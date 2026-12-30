import { dev } from '$app/environment';
import { isListedAgencyHost, normalizeHost } from './agency-hosts';

export {
  AGENCY_CANONICAL_ORIGIN,
  AGENCY_HOST_LIST,
  agencyAliasRedirectUrl,
  isAgencyAliasHost,
  normalizeHost
} from './agency-hosts';

/**
 * The agency landing lives on the owned marketing host. Every other host in
 * the app is either a tenant preview or the admin console; those keep their
 * existing behavior. In dev (localhost) the landing is also served so it can
 * be developed and smoke-tested without touching DNS.
 */
export function isAgencyHost(hostname: string): boolean {
  if (isListedAgencyHost(hostname)) return true;
  const normalized = normalizeHost(hostname);
  return dev && (normalized === 'localhost' || normalized === '127.0.0.1');
}
