import assert from 'node:assert/strict';
import test from 'node:test';

import { createRateLimiter, hitPersistentRateLimit, sha256Hex } from '../src/lib/server/rateLimit.ts';

test('rate limiter allows up to the limit, then blocks', () => {
  const limited = createRateLimiter({ windowMs: 60_000, limit: 2 });
  assert.equal(limited('1.2.3.4'), false);
  assert.equal(limited('1.2.3.4'), false);
  assert.equal(limited('1.2.3.4'), true);
});

test('rate limiter tracks addresses separately', () => {
  const limited = createRateLimiter({ windowMs: 60_000, limit: 1 });
  assert.equal(limited('a'), false);
  assert.equal(limited('b'), false);
  assert.equal(limited('a'), true);
  assert.equal(limited('b'), true);
});

test('sha256Hex is stable and does not echo the raw address', async () => {
  const hash = await sha256Hex('203.0.113.10');
  assert.equal(hash.length, 64);
  assert.notEqual(hash, '203.0.113.10');
  assert.equal(hash, await sha256Hex('203.0.113.10'));
});

test('persistent limiter falls back when D1 is unbound', async () => {
  const fallback = createRateLimiter({ windowMs: 60_000, limit: 1 });
  assert.equal(
    await hitPersistentRateLimit(null, 'checkup', '1.1.1.1', { windowMs: 60_000, limit: 1 }, fallback),
    false
  );
  assert.equal(
    await hitPersistentRateLimit(null, 'checkup', '1.1.1.1', { windowMs: 60_000, limit: 1 }, fallback),
    true
  );
});
