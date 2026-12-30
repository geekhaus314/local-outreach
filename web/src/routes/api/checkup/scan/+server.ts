import { json } from '@sveltejs/kit';
import { auditWebsite, auditSummaryLine } from '$lib/server/audit';
import { getDatabase } from '$lib/server/db';
import { createRateLimiter, hitPersistentRateLimit } from '$lib/server/rateLimit';
import { assertResolvesPublic, parsePublicHttpUrl } from '$lib/server/urlSafety';
import type { RequestHandler } from './$types';

export const prerender = false;

const SCAN_TIMEOUT_MS = 8000;
const MAX_FINDINGS = 12;
const fallbackLimit = createRateLimiter({ windowMs: 60 * 60 * 1000, limit: 8 });

export const POST: RequestHandler = async ({ request, platform, getClientAddress }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Please send the request as JSON.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return json({ error: 'Please enter a website address.' }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const website = typeof input.website === 'string' ? input.website : '';
  const honeypot = typeof input.company === 'string' ? input.company.trim() : '';

  const limited = await hitPersistentRateLimit(
    getDatabase(platform),
    'checkup-scan',
    getClientAddress(),
    { windowMs: 60 * 60 * 1000, limit: 8 },
    fallbackLimit
  );
  if (limited) {
    return json(
      { error: 'Too many instant checks from this address. Try again later, or call (636) 448-3574.' },
      { status: 429 }
    );
  }

  if (honeypot) {
    return json({
      summary: 'No public issues recorded for this request.',
      findings: [],
      health: null,
      reachable: false
    });
  }

  const parsed = parsePublicHttpUrl(website);
  if (!parsed.ok) {
    return json({ error: parsed.error }, { status: 400 });
  }

  const dns = await assertResolvesPublic(parsed.url.hostname);
  if (!dns.ok) {
    return json({ error: dns.error }, { status: 400 });
  }

  try {
    const result = await auditWebsite(parsed.href, '', SCAN_TIMEOUT_MS);
    if (result.finalUrl) {
      try {
        const finalHost = new URL(result.finalUrl).hostname;
        const finalParsed = parsePublicHttpUrl(result.finalUrl);
        if (!finalParsed.ok) {
          return json({ error: 'The site redirected to an address that cannot be checked.' }, { status: 400 });
        }
        const finalDns = await assertResolvesPublic(finalHost);
        if (!finalDns.ok) {
          return json({ error: 'The site redirected to an address that cannot be checked.' }, { status: 400 });
        }
      } catch {
        return json({ error: 'The site redirected to an address that cannot be checked.' }, { status: 400 });
      }
    }

    const findings = [...result.findings]
      .sort((a, b) => b.penalty - a.penalty)
      .slice(0, MAX_FINDINGS)
      .map((finding) => ({
        code: finding.code,
        label: finding.label,
        detail: finding.detail,
        quote: finding.quote || finding.detail
      }));

    return json({
      url: result.url,
      finalUrl: result.finalUrl || result.url,
      title: result.title,
      reachable: result.reachable,
      health: result.health,
      loadMs: result.loadMs,
      summary: auditSummaryLine(result),
      findings,
      note: 'This is an automated first look at the public homepage. It is not a ranking guarantee. Send the follow-up form if you want Jake to review the site by hand.'
    });
  } catch (error) {
    console.error('Instant checkup failed', { url: parsed.href, error });
    return json(
      { error: 'The instant check could not finish. Try again, or send the follow-up form.' },
      { status: 502 }
    );
  }
};
