import {
  AGENCY_THEME_COOKIE,
  AGENCY_THEME_COOKIE_MAX_AGE,
  AGENCY_THEME_STORAGE_KEY,
  DEFAULT_AGENCY_THEME,
  agencyThemes,
  isAgencyThemeName,
  resolveAgencyTheme
} from '$lib/data/agency-themes';

const canUseDom = typeof document !== 'undefined';

function paintChrome(name: string): void {
  if (!canUseDom) return;
  const def = agencyThemes[name] ?? agencyThemes[DEFAULT_AGENCY_THEME];
  document.documentElement.setAttribute('data-agency-theme', name);
  document.documentElement.style.background = def.page;
  document.documentElement.style.colorScheme = def.scheme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', def.page);
}

function persist(name: string): void {
  try {
    localStorage.setItem(AGENCY_THEME_STORAGE_KEY, name);
  } catch {
    /* storage unavailable — the theme still applies for this page view */
  }
  try {
    document.cookie = `${AGENCY_THEME_COOKIE}=${encodeURIComponent(name)}; Path=/; Max-Age=${AGENCY_THEME_COOKIE_MAX_AGE}; SameSite=Lax`;
  } catch {
    /* cookie write blocked */
  }
}

export function readAppliedAgencyTheme(): string {
  if (!canUseDom) return DEFAULT_AGENCY_THEME;
  const attr = document.documentElement.getAttribute('data-agency-theme');
  return resolveAgencyTheme(attr);
}

export function applyAgencyTheme(name: string): boolean {
  if (!isAgencyThemeName(name)) return false;
  if (canUseDom) {
    paintChrome(name);
    persist(name);
  }
  return true;
}

export function restoreAgencyTheme(): string {
  if (!canUseDom) return DEFAULT_AGENCY_THEME;
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(AGENCY_THEME_STORAGE_KEY);
  } catch {
    stored = null;
  }
  const next = resolveAgencyTheme(stored, readAppliedAgencyTheme());
  paintChrome(next);
  return next;
}
