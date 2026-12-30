import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  AGENCY_THEME_STORAGE_KEY,
  DEFAULT_AGENCY_THEME,
  agencyThemeNames,
  agencyThemes,
  isAgencyThemeName,
  resolveAgencyTheme
} from '../src/lib/data/agency-themes.ts';

const css = readFileSync(new URL('../src/lib/styles/agency-themes.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../src/app.html', import.meta.url), 'utf8');
const hero = readFileSync(new URL('../src/lib/components/agency/HeroScene.svelte', import.meta.url), 'utf8');
const chrome = readFileSync(new URL('../src/lib/components/agency/AgencyChrome.svelte', import.meta.url), 'utf8');
const emblem = readFileSync(new URL('../src/lib/components/agency/BrandMark.svelte', import.meta.url), 'utf8');
const fx = readFileSync(new URL('../src/lib/components/agency/ThemeFx.svelte', import.meta.url), 'utf8');
const checkup = readFileSync(new URL('../src/lib/components/agency/CheckupForm.svelte', import.meta.url), 'utf8');

function lin(channel) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const value = hex.replace('#', '');
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a, b) {
  const first = luminance(a);
  const second = luminance(b);
  const [hi, lo] = first > second ? [first, second] : [second, first];
  return (hi + 0.05) / (lo + 0.05);
}

function token(theme, name) {
  const block = css.split(`html[data-agency-theme='${theme}']`)[1];
  assert.ok(block, `missing CSS block for ${theme}`);
  const match = block.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(match, `missing ${name} in ${theme}`);
  return match[1];
}

test('agency theme registry matches the five named looks', () => {
  assert.deepEqual(agencyThemeNames, ['nocturne', 'matrix', 'cyan', 'paper', 'blueprint']);
  assert.equal(DEFAULT_AGENCY_THEME, 'nocturne');
  assert.equal(AGENCY_THEME_STORAGE_KEY, 'webrehabstl.theme');
  for (const name of agencyThemeNames) {
    assert.equal(agencyThemes[name].page.startsWith('#'), true);
    assert.match(css, new RegExp(`html\\[data-agency-theme='${name}'\\]`));
    assert.match(html, new RegExp(`${name}:`));
  }
});

test('unknown agency themes fall back to nocturne', () => {
  assert.equal(isAgencyThemeName('paper'), true);
  assert.equal(isAgencyThemeName('dark'), false);
  assert.equal(resolveAgencyTheme('nope'), 'nocturne');
});

test('every agency theme keeps text and primary buttons at WCAG AA', () => {
  for (const name of agencyThemeNames) {
    const bg = token(name, '--color-bg');
    const text = token(name, '--color-text');
    const muted = token(name, '--color-text-muted');
    const brand = token(name, '--color-brand');
    const brandContrast = token(name, '--color-brand-contrast');
    const accent = token(name, '--color-accent');
    assert.ok(contrast(text, bg) >= 4.5, `${name} text/bg ${contrast(text, bg)}`);
    assert.ok(contrast(muted, bg) >= 4.5, `${name} muted/bg ${contrast(muted, bg)}`);
    assert.ok(contrast(brandContrast, brand) >= 4.5, `${name} button ${contrast(brandContrast, brand)}`);
    assert.ok(contrast(accent, bg) >= 4.5, `${name} accent/bg ${contrast(accent, bg)}`);
  }
});

test('pre-paint bootstrap restores the agency theme before first paint', () => {
  assert.match(html, /webrehabstl\.theme/);
  assert.match(html, /data-agency-theme/);
  assert.match(html, /nocturne/);
});

test('hero scene keeps Jake\'s wireframe and adds cursor drift', () => {
  assert.match(hero, /IcosahedronGeometry\(1\.35, 1\)/);
  assert.match(hero, /await import\('three'\)/);
  assert.match(hero, /prefers-reduced-motion/);
  assert.match(hero, /pointermove/);
  assert.match(hero, /drift/);
});

test('agency chrome no longer uses the PR 15 palette toggle or display fonts', () => {
  assert.doesNotMatch(chrome, /Playfair Display/);
  assert.doesNotMatch(chrome, /Plus Jakarta Sans/);
  assert.doesNotMatch(chrome, /webrehabstl\.palette/);
  assert.match(chrome, /ThemeDock/);
  assert.match(chrome, /ThemeFx/);
  assert.match(chrome, /Space Grotesk|space-grotesk/);
});

test('emblem is a cracked-pane repair mark with no heartbeat or monogram', () => {
  assert.match(emblem, /class="crack"/);
  assert.match(emblem, /class="stitch"/);
  assert.doesNotMatch(emblem, /pulse/);
  assert.doesNotMatch(emblem, /M16 46h10/);
});

test('paper theme keeps Jake\'s lyric quotes, doodles, and original sticker', () => {
  assert.match(fx, /So long and goodnight/);
  assert.match(fx, /The taste of ink is getting old/);
  assert.match(fx, /doodle-layer/);
  assert.match(fx, /VOLT/);
});

test('follow-up fields open after a scan result, a failed scan, or a skip', () => {
  assert.match(checkup, /showFollowUp/);
  assert.match(checkup, /followUpOpen = true/);
  assert.match(checkup, /Skip to the hand review/);
  assert.match(checkup, /Request the follow-up review/);
});
