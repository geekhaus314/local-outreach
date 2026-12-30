<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import '@fontsource/space-grotesk/latin-500.css';
  import '@fontsource/space-grotesk/latin-700.css';
  import '@fontsource/permanent-marker/latin-400.css';
  import '@fontsource/inter/latin-400.css';
  import '@fontsource/inter/latin-600.css';
  import '@fontsource/inter/latin-700.css';
  import '@fontsource/ibm-plex-mono/latin-400.css';
  import '@fontsource/ibm-plex-mono/latin-600.css';
  import styles from './AgencyChrome.module.css';
  import BrandMark from './BrandMark.svelte';
  import ThemeDock from './ThemeDock.svelte';
  import ThemeFx from './ThemeFx.svelte';
  import { AGENCY_CONTACT } from '$lib/data/agency-content';
  import { restoreAgencyTheme } from '$lib/stores/agency-theme.svelte';

  let { children, current = '/' }: { children: Snippet; current?: string } = $props();
  let menuOpen = $state(false);

  const nav = [
    { href: '/services', label: 'Services' },
    { href: '/about', label: 'About' },
    { href: '/work', label: 'Work' },
    { href: '/designs', label: 'Designs' },
    { href: '/#checkup', label: 'Checkup' }
  ];

  onMount(() => {
    restoreAgencyTheme();
  });
</script>

<div class={styles.agency}>
  <a class={styles.skip} href="#main">Skip to content</a>

  <header class={styles.header}>
    <div class={styles.shell}>
      <a class={styles.brand} href="/" aria-label="Web Rehab STL home">
        <BrandMark />
      </a>

      <button
        class={styles.menuBtn}
        type="button"
        aria-expanded={menuOpen}
        aria-controls="agency-nav"
        onclick={() => (menuOpen = !menuOpen)}
      >
        {menuOpen ? 'Close' : 'Menu'}
      </button>

      <nav id="agency-nav" class={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`} aria-label="Primary">
        {#each nav as item}
          <a href={item.href} aria-current={current === item.href ? 'page' : undefined}>{item.label}</a>
        {/each}
      </nav>

      <div class={styles.actions}>
        <a class={styles.phone} href={`tel:${AGENCY_CONTACT.phone}`}>{AGENCY_CONTACT.phoneDisplay}</a>
      </div>
    </div>
    <ThemeDock />
  </header>

  <ThemeFx />

  <main id="main">
    {@render children()}
  </main>

  <footer class={styles.footer}>
    <div class={styles.shell}>
      <div class={styles.footerGrid}>
        <div>
          <div class={styles.footerBrand}>
            <BrandMark />
          </div>
          <p>
            Website repair studio in Florissant, working across the St. Louis metro.
            Measure the homepage, then fix what is costing the owner calls.
          </p>
        </div>
        <div>
          <h2>Contact</h2>
          <a href={`tel:${AGENCY_CONTACT.phone}`}>{AGENCY_CONTACT.phoneDisplay}</a>
          <a href={`mailto:${AGENCY_CONTACT.email}`}>{AGENCY_CONTACT.email}</a>
          <p>Jake Viefhaus · Florissant, Missouri</p>
        </div>
        <div>
          <h2>Explore</h2>
          {#each nav as item}
            <a href={item.href}>{item.label}</a>
          {/each}
          <a href="/privacy">Privacy</a>
        </div>
      </div>
      <div class={styles.footerBase}>
        <p>© {new Date().getFullYear()} Web Rehab STL · St. Louis, Missouri</p>
        <a href="/privacy">Privacy notice</a>
      </div>
    </div>
  </footer>
</div>
