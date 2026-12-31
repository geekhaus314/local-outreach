import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import {
  auditSummaryLine,
  auditWebsite,
  hasDetectedLegacyStack
} from '../src/lib/server/audit.ts';

const WEB_ROOT = new URL('..', import.meta.url).pathname;

function reachableResult(evidence = {}, findings = []) {
  return {
    url: 'https://example.com/',
    domain: 'example.com',
    reachable: true,
    status: 200,
    finalUrl: 'https://example.com/',
    isSocialOnly: false,
    isParked: false,
    redirectedDomain: '',
    health: 100,
    needsRehab: false,
    loadMs: 120,
    title: 'Example Plumbing',
    blocked: false,
    servesOtherBusiness: '',
    findings,
    evidence,
    error: null
  };
}

test('empty legacy_stack array is not treated as a detected legacy stack', () => {
  assert.equal(hasDetectedLegacyStack({ legacy_stack: [], modern_stack: [] }), false);
  assert.equal(
    auditSummaryLine(reachableResult({ legacy_stack: [], modern_stack: [] })),
    'live, no major issues detected'
  );
});

test('legacy stack label appears only when markers match the LEGACY_STACK finding', () => {
  assert.equal(
    hasDetectedLegacyStack({ legacy_stack: ['jquery.min.js'], modern_stack: [] }),
    true
  );
  assert.equal(
    auditSummaryLine(
      reachableResult({ legacy_stack: ['jquery.min.js'], modern_stack: [] })
    ),
    'legacy stack'
  );
  assert.equal(
    hasDetectedLegacyStack({
      legacy_stack: ['jquery.min.js'],
      modern_stack: ['svelte']
    }),
    false
  );
  assert.equal(
    auditSummaryLine(
      reachableResult({
        legacy_stack: ['jquery.min.js'],
        modern_stack: ['svelte']
      })
    ),
    'live, no major issues detected'
  );
});

test('customer-facing audit copy does not claim ads.txt is required for Google Ads', () => {
  const source = readFileSync(join(WEB_ROOT, 'src/lib/server/audit.ts'), 'utf8');
  assert.equal(source.includes("path: 'ads.txt'"), false);
  assert.equal(source.includes('will suspend the account'), false);
  assert.equal(source.includes('Google requires you to declare yourself'), false);
});

function htmlResponse(body, url, status = 200) {
  const response = new Response(body, {
    status,
    headers: { 'content-type': status === 200 ? 'text/html' : 'text/plain' }
  });
  Object.defineProperty(response, 'url', { value: url });
  return response;
}

const HEALTHY_HOMEPAGE = `<!doctype html>
<html>
<head>
  <title>Example Plumbing in St. Louis County</title>
  <meta name="description" content="Family plumbing repair, drain cleaning, and water heater service across St. Louis County.">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="canonical" href="https://example.com/">
  <meta property="og:title" content="Example Plumbing">
  <meta property="og:description" content="Plumbing repair in St. Louis County.">
  <meta property="og:image" content="https://example.com/og.png">
  <script type="application/ld+json">{"@type":"LocalBusiness","name":"Example Plumbing"}</script>
  <script src="https://www.googletagmanager.com/gtag/js"></script>
</head>
<body>
  <h1>Example Plumbing</h1>
  <p>${'We repair pipes, water heaters, and drains for homes in St. Louis County. '.repeat(40)}</p>
  <a href="tel:+13145550100">Call Example Plumbing</a>
  <form action="/contact"><button type="submit">Request a quote</button></form>
  <p>Copyright 2026 Example Plumbing</p>
  <img alt="technician" src="https://example.com/tech.jpg">
  <a href="https://www.google.com/maps">Google reviews</a>
</body>
</html>`;

test('instant audit does not emit an ads.txt finding when the file is missing', async () => {
  const originalFetch = globalThis.fetch;
  const requested = [];
  globalThis.fetch = async (input) => {
    const href = String(input);
    requested.push(href);
    if (href === 'https://example.com/' || href === 'https://example.com') {
      return htmlResponse(HEALTHY_HOMEPAGE, 'https://example.com/');
    }
    return htmlResponse('not found', href, 404);
  };

  try {
    const result = await auditWebsite('https://example.com/', 'Example Plumbing', 2000);
    const quotes = result.findings.map((finding) => finding.quote).join('\n');
    const labels = result.findings.map((finding) => finding.label).join('\n');

    assert.equal(result.reachable, true);
    assert.equal(
      result.findings.some((finding) => finding.code.includes('ADS_TXT') || finding.label.toLowerCase().includes('ads.txt')),
      false
    );
    assert.equal(labels.toLowerCase().includes('ads.txt'), false);
    assert.equal(quotes.toLowerCase().includes('ads.txt'), false);
    assert.equal(quotes.includes('suspend'), false);
    assert.equal(requested.some((href) => href.endsWith('/ads.txt')), false);
    assert.equal(auditSummaryLine(result).includes('legacy stack'), false);
    assert.deepEqual(result.evidence.legacy_stack, []);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
