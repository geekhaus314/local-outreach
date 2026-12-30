import type { D1Database } from '@cloudflare/workers-types';

/**
 * Per-isolate sliding-window limiter. Used as a fallback when D1 is unbound
 * (local tests) and as a cheap first line in front of the persistent counter.
 */
export function createRateLimiter(options: { windowMs: number; limit: number }) {
  const hits = new Map<string, number[]>();

  return function rateLimited(ip: string): boolean {
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((time) => now - time < options.windowMs);

    if (recent.length >= options.limit) {
      return true;
    }

    recent.push(now);
    hits.set(ip, recent);

    if (hits.size > 500) {
      for (const [key, times] of hits) {
        if (times.every((time) => now - time >= options.windowMs)) hits.delete(key);
      }
    }

    return false;
  };
}

export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function ensureRateLimitTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS rate_limits (
        key TEXT PRIMARY KEY,
        window_start INTEGER NOT NULL,
        count INTEGER NOT NULL
      )`
    )
    .run();
}

/**
 * D1-backed fixed window. Returns true when the caller is over the limit.
 * Creates the table if the additive migration has not been applied yet, so a
 * production deploy cannot 500 the public forms while the migration is pending.
 */
export async function hitPersistentRateLimit(
  db: D1Database | null,
  bucket: string,
  clientKey: string,
  options: { windowMs: number; limit: number },
  fallback: (ip: string) => boolean
): Promise<boolean> {
  if (!db) return fallback(clientKey);

  const key = `${bucket}:${await sha256Hex(clientKey)}`;
  const now = Date.now();

  try {
    await ensureRateLimitTable(db);
    const row = await db
      .prepare('SELECT window_start, count FROM rate_limits WHERE key = ?')
      .bind(key)
      .first<{ window_start: number; count: number }>();

    if (!row || now - row.window_start >= options.windowMs) {
      await db
        .prepare(
          `INSERT INTO rate_limits (key, window_start, count) VALUES (?, ?, 1)
           ON CONFLICT(key) DO UPDATE SET window_start = excluded.window_start, count = 1`
        )
        .bind(key, now)
        .run();
      return false;
    }

    if (row.count >= options.limit) return true;

    await db.prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?').bind(key).run();
    return false;
  } catch (error) {
    console.error('Persistent rate limit failed; using isolate fallback', { bucket, error });
    return fallback(clientKey);
  }
}
