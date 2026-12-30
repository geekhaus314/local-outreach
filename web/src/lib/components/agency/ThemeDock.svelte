<script lang="ts">
  import { onMount } from 'svelte';
  import { agencyThemes, agencyThemeNames } from '$lib/data/agency-themes';
  import { applyAgencyTheme, readAppliedAgencyTheme, restoreAgencyTheme } from '$lib/stores/agency-theme.svelte';

  let current = $state('nocturne');

  onMount(() => {
    current = restoreAgencyTheme();
    const onStorage = (event: StorageEvent) => {
      if (event.key !== 'webrehabstl.theme' || !event.newValue) return;
      if (applyAgencyTheme(event.newValue)) current = event.newValue;
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  });

  function choose(name: string): void {
    if (!applyAgencyTheme(name)) return;
    current = name;
  }

  function syncFromDom(): void {
    current = readAppliedAgencyTheme();
  }
</script>

<nav class="dock" aria-label="Visual theme — each one restyles the whole site">
  {#each agencyThemeNames as name (name)}
    {@const def = agencyThemes[name]}
    <button
      type="button"
      class:active={current === name}
      aria-pressed={current === name}
      title={`${def.label} — ${def.description}`}
      onclick={() => choose(name)}
      onfocus={syncFromDom}
    >
      <i aria-hidden="true" style={`background:${def.accent}; box-shadow: 0 0 0 1px ${def.page}`}></i>
      {def.label}
    </button>
  {/each}
</nav>

<style>
  .dock {
    position: fixed;
    left: 14px;
    bottom: 14px;
    z-index: 80;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 6px;
    max-width: calc(100vw - 28px);
    padding: 7px 9px;
    background: var(--color-surface);
    border: var(--border-width, 1px) var(--border-style, solid) var(--color-border);
    color: var(--color-text);
  }

  button {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    border: 1px solid var(--color-border);
    background: var(--color-bg);
    color: var(--color-text);
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    padding: 0.38rem 0.55rem;
    cursor: pointer;
  }

  button i {
    width: 9px;
    height: 9px;
    flex-shrink: 0;
  }

  button:hover,
  button.active {
    border-color: var(--color-accent);
    color: var(--color-text);
  }

  button.active {
    background: var(--color-brand);
    color: var(--color-brand-contrast);
    border-color: var(--color-brand);
  }

  @media (max-width: 760px) {
    .dock {
      position: static;
      right: auto;
      bottom: auto;
      max-width: none;
      justify-content: center;
      border-left: 0;
      border-right: 0;
      padding: 0.55rem 0.6rem;
    }
  }
</style>
