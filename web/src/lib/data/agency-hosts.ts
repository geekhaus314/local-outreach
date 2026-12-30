const AGENCY_HOSTNAMES = new Set(['webrehabstl.com', 'www.webrehabstl.com']);
const AGENCY_ALIAS_HOSTNAMES = new Set(['webrehabstl.info', 'www.webrehabstl.info']);

export const AGENCY_HOST_LIST: string[] = ['webrehabstl.com', 'www.webrehabstl.com'];
export const AGENCY_CANONICAL_ORIGIN = 'https://webrehabstl.com';

export function normalizeHost(hostname: string): string {
  return hostname.toLowerCase().replace(/\.+$/, '');
}

export function isListedAgencyHost(hostname: string): boolean {
  return AGENCY_HOSTNAMES.has(normalizeHost(hostname));
}

export function isAgencyAliasHost(hostname: string): boolean {
  return AGENCY_ALIAS_HOSTNAMES.has(normalizeHost(hostname));
}

/** 301 target for the .info aliases. Path and query are preserved. */
export function agencyAliasRedirectUrl(url: URL): string | null {
  if (!isAgencyAliasHost(url.hostname)) return null;
  const target = new URL(url.pathname + url.search, AGENCY_CANONICAL_ORIGIN);
  return target.toString();
}
