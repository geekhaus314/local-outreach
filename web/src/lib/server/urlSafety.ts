const MAX_URL_LENGTH = 500;
const ALLOWED_PORTS = new Set(['', '80', '443']);

export interface UrlParseOk {
  ok: true;
  url: URL;
  href: string;
}

export interface UrlParseFail {
  ok: false;
  error: string;
}

export type UrlParseResult = UrlParseOk | UrlParseFail;

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  const nums = parts.map((part) => Number(part));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return ((nums[0] << 24) >>> 0) + (nums[1] << 16) + (nums[2] << 8) + nums[3];
}

function inCidr(ip: number, base: string, bits: number): boolean {
  const baseInt = ipv4ToInt(base);
  if (baseInt === null) return false;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ip & mask) === (baseInt & mask);
}

export function isPrivateIpv4(ip: string): boolean {
  const value = ipv4ToInt(ip);
  if (value === null) return false;
  return (
    inCidr(value, '0.0.0.0', 8) ||
    inCidr(value, '10.0.0.0', 8) ||
    inCidr(value, '100.64.0.0', 10) ||
    inCidr(value, '127.0.0.0', 8) ||
    inCidr(value, '169.254.0.0', 16) ||
    inCidr(value, '172.16.0.0', 12) ||
    inCidr(value, '192.168.0.0', 16) ||
    inCidr(value, '192.0.0.0', 24) ||
    inCidr(value, '198.51.100.0', 24) ||
    inCidr(value, '203.0.113.0', 24) ||
    inCidr(value, '224.0.0.0', 4) ||
    inCidr(value, '240.0.0.0', 4)
  );
}

export function isPrivateIpv6(ip: string): boolean {
  const normalized = ip.toLowerCase().replace(/^\[|\]$/g, '');
  if (normalized === '::1' || normalized === '::') return true;
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
  if (normalized.startsWith('fe80:')) return true;
  if (normalized.startsWith('::ffff:')) {
    return isPrivateIpv4(normalized.slice('::ffff:'.length));
  }
  return false;
}

function isPublicHostname(hostname: string): boolean {
  const host = (hostname ?? '').toLowerCase().replace(/\.$/, '');
  if (!host) return false;

  if (/^\[?[0-9a-f:.]+\]?$/.test(host) && /[:]/.test(host)) {
    if (host.includes('::1') || host.startsWith('fe80') || host.startsWith('fc') || host.startsWith('fd')) {
      return false;
    }
    const mapped = host.match(/ffff:(\d+\.\d+\.\d+\.\d+)/);
    if (mapped) return isPublicHostname(mapped[1]);
    return true;
  }

  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const parts = ipv4.slice(1).map(Number);
    if (parts.some((part) => part > 255)) return false;
    return !isPrivateIpv4(parts.join('.'));
  }

  if (!host.includes('.')) return false;
  if (host === 'localhost' || host.endsWith('.localhost')) return false;

  const reservedSuffixes = ['.local', '.internal', '.lan', '.home', '.corp', '.test', '.example', '.invalid', '.arpa'];
  if (reservedSuffixes.some((suffix) => host.endsWith(suffix))) return false;

  const blockedHosts = new Set(['metadata.google.internal', 'metadata.goog', 'instance-data', '169.254.169.254']);
  if (blockedHosts.has(host)) return false;

  return true;
}

export function parsePublicHttpUrl(raw: string): UrlParseResult {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return { ok: false, error: 'Please enter a website address.' };
  if (trimmed.length > MAX_URL_LENGTH) {
    return { ok: false, error: 'That website address is too long.' };
  }
  if (/\s/.test(trimmed)) {
    return { ok: false, error: 'Please enter a single website address, with no spaces.' };
  }

  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: 'Please enter a valid website address, such as yourbusiness.com.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only http and https addresses can be checked.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'Website addresses with a username or password cannot be checked.' };
  }
  if (!ALLOWED_PORTS.has(parsed.port)) {
    return { ok: false, error: 'Only standard web ports can be checked.' };
  }

  const hostname = parsed.hostname.replace(/\.$/, '').toLowerCase();
  if (!hostname || !isPublicHostname(hostname)) {
    return { ok: false, error: 'That address is not a public website.' };
  }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname) && isPrivateIpv4(hostname)) {
    return { ok: false, error: 'That address is not a public website.' };
  }
  if (hostname.includes(':') && isPrivateIpv6(hostname)) {
    return { ok: false, error: 'That address is not a public website.' };
  }

  parsed.hash = '';
  return { ok: true, url: parsed, href: parsed.href };
}

type DnsAnswer = { type?: number; data?: string };

async function resolveRecords(hostname: string, type: 'A' | 'AAAA'): Promise<string[]> {
  const endpoint = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(hostname)}&type=${type}`;
  const response = await fetch(endpoint, {
    headers: { accept: 'application/dns-json' }
  });
  if (!response.ok) {
    throw new Error(`DNS lookup failed for ${hostname}`);
  }
  const payload = (await response.json()) as { Answer?: DnsAnswer[] };
  const wanted = type === 'A' ? 1 : 28;
  return (payload.Answer ?? [])
    .filter((answer) => answer.type === wanted && typeof answer.data === 'string')
    .map((answer) => answer.data as string);
}

export async function assertResolvesPublic(hostname: string): Promise<UrlParseFail | { ok: true }> {
  const host = hostname.replace(/\.$/, '').toLowerCase();
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(':')) {
    return { ok: true };
  }

  try {
    const [aRecords, aaaaRecords] = await Promise.all([
      resolveRecords(host, 'A'),
      resolveRecords(host, 'AAAA')
    ]);
    const addresses = [...aRecords, ...aaaaRecords];
    if (!addresses.length) {
      return { ok: false, error: 'That hostname did not resolve to a public address.' };
    }
    for (const address of addresses) {
      const bare = address.replace(/\.$/, '');
      if (bare.includes(':') ? isPrivateIpv6(bare) : isPrivateIpv4(bare)) {
        return { ok: false, error: 'That hostname resolves to a private address.' };
      }
    }
    return { ok: true };
  } catch (error) {
    console.error('Public DNS check failed', { hostname: host, error });
    return { ok: false, error: 'The website address could not be verified. Please try again.' };
  }
}
