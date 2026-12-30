import assert from 'node:assert/strict';
import test from 'node:test';

import { agencyAliasRedirectUrl, isAgencyAliasHost, isListedAgencyHost } from '../src/lib/data/agency-hosts.ts';
import { parsePublicHttpUrl, isPrivateIpv4, isPrivateIpv6 } from '../src/lib/server/urlSafety.ts';

test('public URL parser accepts bare domains and strips hashes', () => {
  const parsed = parsePublicHttpUrl('Example.com/path#section');
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.url.hostname, 'example.com');
    assert.equal(parsed.url.hash, '');
  }
});

test('public URL parser rejects credentials, odd ports, and private hosts', () => {
  assert.equal(parsePublicHttpUrl('https://user:pass@example.com').ok, false);
  assert.equal(parsePublicHttpUrl('https://example.com:8443').ok, false);
  assert.equal(parsePublicHttpUrl('http://127.0.0.1').ok, false);
  assert.equal(parsePublicHttpUrl('http://localhost').ok, false);
  assert.equal(parsePublicHttpUrl('file:///etc/passwd').ok, false);
  assert.equal(parsePublicHttpUrl('javascript:alert(1)').ok, false);
});

test('private address helpers catch loopback and mapped IPv6', () => {
  assert.equal(isPrivateIpv4('10.0.0.8'), true);
  assert.equal(isPrivateIpv4('8.8.8.8'), false);
  assert.equal(isPrivateIpv6('::1'), true);
  assert.equal(isPrivateIpv6('::ffff:192.168.1.9'), true);
});

test('info aliases redirect to the canonical https origin and keep the path', () => {
  assert.equal(isAgencyAliasHost('webrehabstl.info'), true);
  assert.equal(isAgencyAliasHost('www.webrehabstl.info'), true);
  assert.equal(isListedAgencyHost('webrehabstl.info'), false);
  const target = agencyAliasRedirectUrl(new URL('https://www.webrehabstl.info/about?x=1'));
  assert.equal(target, 'https://webrehabstl.com/about?x=1');
  assert.equal(agencyAliasRedirectUrl(new URL('https://preview.example/admin')), null);
});
