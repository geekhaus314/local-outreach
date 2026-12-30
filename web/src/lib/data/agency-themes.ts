/**
 * Agency theme registry for webrehabstl.com.
 *
 * Identity only: name, label, scheme, and the two colours the dock and
 * browser chrome need. Palettes and look tokens live in
 * `src/lib/styles/agency-themes.css` as `html[data-agency-theme]` blocks
 * so a saved theme can paint before hydration.
 *
 * Tenant preview themes stay in `themes.ts` and are never mixed with these.
 */

export interface AgencyThemeDefinition {
  label: string;
  description: string;
  scheme: 'dark' | 'light';
  page: string;
  accent: string;
}

export const DEFAULT_AGENCY_THEME = 'nocturne';
export const AGENCY_THEME_STORAGE_KEY = 'webrehabstl.theme';
export const AGENCY_THEME_COOKIE = 'webrehabstl-theme';
export const AGENCY_THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const agencyThemes: Record<string, AgencyThemeDefinition> = {
  nocturne: {
    label: 'Nocturne',
    description: 'Editorial dark — crimson signal, italic serif heads',
    scheme: 'dark',
    page: '#0b0c10',
    accent: '#fb7185'
  },
  matrix: {
    label: 'Matrix',
    description: 'Terminal — phosphor green, hard edges, scanlines',
    scheme: 'dark',
    page: '#020603',
    accent: '#4ade80'
  },
  cyan: {
    label: 'Cyan',
    description: 'HUD console — ice type, chamfered panels',
    scheme: 'dark',
    page: '#030a12',
    accent: '#7dd3fc'
  },
  paper: {
    label: 'Paper',
    description: 'Composition notebook — ruled lines, ink, red margin',
    scheme: 'light',
    page: '#f0e8d2',
    accent: '#8f1d24'
  },
  blueprint: {
    label: 'Blueprint',
    description: 'Drafting table — navy ground, dashed rules, mono',
    scheme: 'dark',
    page: '#08234a',
    accent: '#bfdbfe'
  }
};

export const agencyThemeNames = Object.keys(agencyThemes);

export function isAgencyThemeName(value: unknown): value is keyof typeof agencyThemes {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(agencyThemes, value);
}

export function resolveAgencyTheme(value: unknown, fallback = DEFAULT_AGENCY_THEME): string {
  return isAgencyThemeName(value) ? value : fallback;
}
