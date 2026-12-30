<script lang="ts">
  import { onMount } from 'svelte';
  import { applyAgencyTheme, restoreAgencyTheme } from '$lib/stores/agency-theme.svelte';

  let fx = $state<'on' | 'off'>('on');

  onMount(() => {
    restoreAgencyTheme();
    try {
      fx = localStorage.getItem('webrehabstl.themeFx') === 'off' ? 'off' : 'on';
    } catch {
      fx = 'on';
    }
    document.documentElement.setAttribute('data-theme-fx', fx);
  });

  function toggleFx(): void {
    fx = fx === 'on' ? 'off' : 'on';
    document.documentElement.setAttribute('data-theme-fx', fx);
    try {
      localStorage.setItem('webrehabstl.themeFx', fx);
    } catch {
      /* storage unavailable */
    }
    applyAgencyTheme(document.documentElement.getAttribute('data-agency-theme') ?? 'nocturne');
  }
</script>

<div class="fx-root" aria-hidden="true">
  <div class="doodle-layer">
    <svg class="doodle skull" viewBox="0 0 130 140" fill="none">
      <path d="M28 62 C 24 24, 106 24, 102 62 C 100 84, 88 92, 88 104 L42 104 C 42 92, 30 84, 28 62 Z" />
      <path d="M46 50 l12 12 M58 50 l-12 12 M74 50 l12 12 M86 50 l-12 12" />
      <path d="M50 76 l8 6 8 -8 8 8 8 -6" />
    </svg>
    <svg class="doodle eye" viewBox="0 0 160 90" fill="none">
      <path d="M10 45 Q80 8 150 45 Q80 82 10 45 Z" />
      <circle cx="80" cy="45" r="16" />
      <circle cx="80" cy="45" r="6" />
    </svg>
    <svg class="doodle spiral" viewBox="0 0 100 100" fill="none">
      <path d="M50 50 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 -8 a13 13 0 1 1 -13 13 a19 19 0 1 1 19 -19 a26 26 0 1 1 -26 26" />
    </svg>
  </div>

  <blockquote class="lyric-scribble">
    “So long and goodnight”<br />
    “The taste of ink is getting old”
    <cite>— mcr / the used</cite>
  </blockquote>

  <div class="sticker" title="Original repair-energy sticker">
    <span>VOLT</span>
    <strong>RX</strong>
    <em>REHAB FUEL</em>
  </div>
</div>

<button class="fx-toggle" type="button" onclick={toggleFx} aria-pressed={fx === 'on'}>
  FX {fx === 'on' ? 'On' : 'Off'}
</button>

<style>
  .doodle-layer,
  .lyric-scribble,
  .sticker {
    display: none;
  }

  .fx-toggle {
    position: fixed;
    right: 14px;
    bottom: 14px;
    z-index: 81;
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text);
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 600;
    padding: 0.32rem 0.5rem;
    cursor: pointer;
  }

  :global(html[data-agency-theme='paper'][data-theme-fx='on']) .doodle-layer,
  :global(html[data-agency-theme='paper'][data-theme-fx='on']) .lyric-scribble,
  :global(html[data-agency-theme='paper'][data-theme-fx='on']) .sticker {
    display: block;
  }

  .doodle-layer {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 2;
  }

  .doodle {
    position: absolute;
    stroke: #171411;
    stroke-width: 2.2;
    stroke-linecap: round;
    opacity: 0.55;
  }

  .skull {
    right: 18px;
    bottom: 78px;
    width: 92px;
  }

  .eye {
    right: 22px;
    top: 88px;
    width: 110px;
  }

  .spiral {
    left: 22px;
    bottom: 88px;
    width: 64px;
  }

  .lyric-scribble {
    position: fixed;
    left: auto;
    right: 24px;
    top: 492px;
    bottom: auto;
    z-index: 3;
    max-width: 240px;
    margin: 0;
    padding: 0.45rem 0.7rem;
    border-left: 2.5px solid #8f1d24;
    font-family: var(--font-display);
    font-size: 0.92rem;
    line-height: 1.35;
    color: #1a2033;
    transform: rotate(-1.2deg);
    pointer-events: none;
    background: rgb(143 29 36 / 0.08);
  }

  .lyric-scribble cite {
    display: block;
    margin-top: 0.2rem;
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-style: normal;
    color: #3f4658;
  }

  .sticker {
    position: fixed;
    right: 18px;
    top: 92px;
    z-index: 3;
    width: 74px;
    padding: 0.45rem 0.35rem 0.4rem;
    background: #171411;
    color: #d7ff3c;
    text-align: center;
    transform: rotate(9deg);
    pointer-events: none;
    box-shadow: 2px 3px 0 rgb(0 0 0 / 0.28);
    font-family: var(--font-mono);
  }

  .sticker span,
  .sticker em {
    display: block;
    font-size: 0.58rem;
    letter-spacing: 0.16em;
    font-style: normal;
  }

  .sticker strong {
    display: block;
    font-size: 1.35rem;
    line-height: 1;
    letter-spacing: 0.08em;
  }

  @media (max-width: 760px) {
    .fx-toggle {
      position: static;
      margin: 0.35rem 0.7rem 0.15rem;
    }

    .lyric-scribble,
    .sticker,
    .spiral {
      display: none !important;
    }

    .skull,
    .eye {
      opacity: 0.28;
      width: 64px;
    }
  }
</style>
