<script lang="ts">
  import { onMount } from 'svelte';
  import { agencyThemes, agencyThemeNames } from '$lib/data/agency-themes';
  import { applyAgencyTheme, readAppliedAgencyTheme, restoreAgencyTheme } from '$lib/stores/agency-theme.svelte';

  let current = $state('nocturne');
  let fx = $state<'on' | 'off'>('on');

  onMount(() => {
    current = restoreAgencyTheme();
    try {
      fx = localStorage.getItem('webrehabstl.themeFx') === 'off' ? 'off' : 'on';
    } catch {
      fx = 'on';
    }
    document.documentElement.setAttribute('data-theme-fx', fx);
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

  function toggleFx(): void {
    fx = fx === 'on' ? 'off' : 'on';
    document.documentElement.setAttribute('data-theme-fx', fx);
    try {
      localStorage.setItem('webrehabstl.themeFx', fx);
    } catch {
      /* storage unavailable */
    }
  }
</script>

<div class="dockBar">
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
        <span>{def.label}</span>
      </button>
    {/each}
  </nav>
  <button class="fx" type="button" onclick={toggleFx} aria-pressed={fx === 'on'}>
    FX {fx === 'on' ? 'On' : 'Off'}
  </button>
</div>

<style>
  .dockBar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    width: min(1080px, calc(100% - 2.5rem));
    margin-inline: auto;
    padding: 0.4rem 0 0.55rem;
    border-top: 1px solid var(--color-border);
  }

  .dock {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 6px;
    color: var(--color-text);
  }

  .fx {
    flex: none;
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text);
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 600;
    padding: 0.32rem 0.5rem;
    cursor: pointer;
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
    .dockBar {
      width: calc(100% - 1.4rem);
      padding: 0.3rem 0 0.4rem;
    }

    .dock {
      gap: 0.35rem;
      overflow-x: auto;
      flex-wrap: nowrap;
    }

    .dock button span {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }

    .dock button {
      padding: 0.35rem;
    }
  }
</style>
