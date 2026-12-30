<script lang="ts">
  let {
    variant = 'lockup',
    title = 'Web Rehab STL'
  }: { variant?: 'lockup' | 'emblem'; title?: string } = $props();
</script>

{#if variant === 'emblem'}
  <svg class="emblem" viewBox="0 0 88 88" role="img" aria-label={title}>
    <circle class="disc" cx="42" cy="42" r="34"></circle>
    <circle class="inner" cx="42" cy="42" r="24"></circle>
    <path class="ring" d="M75.92 39.63A34 34 0 1 1 60.02 13.17"></path>
    <path class="ticks" d="M42 4v10M42 70v10M4 42h10M70 42h10"></path>
    <path class="pulse" d="M14 46h11l3.5-1 4.5-18 6.5 34 5.5-24 4.5 8h20"></path>
    <path class="stitch" d="M60.4 24.8 76.2 12.6M64.6 32.2 83.1 24.4"></path>
    <rect class="node" x="12.4" y="42.4" width="6.4" height="6.4"></rect>
    <rect class="node" x="65.2" y="42.4" width="6.4" height="6.4"></rect>
  </svg>
{:else}
  <svg class="lockup" viewBox="0 0 468 88" role="img" aria-label={title}>
    <g transform="translate(2 2)">
      <circle class="disc" cx="42" cy="42" r="34"></circle>
      <circle class="inner" cx="42" cy="42" r="24"></circle>
      <path class="ring" d="M75.92 39.63A34 34 0 1 1 60.02 13.17"></path>
      <path class="ticks" d="M42 4v10M42 70v10M4 42h10M70 42h10"></path>
      <path class="pulse" d="M14 46h11l3.5-1 4.5-18 6.5 34 5.5-24 4.5 8h20"></path>
      <path class="stitch" d="M60.4 24.8 76.2 12.6M64.6 32.2 83.1 24.4"></path>
      <rect class="node" x="12.4" y="42.4" width="6.4" height="6.4"></rect>
      <rect class="node" x="65.2" y="42.4" width="6.4" height="6.4"></rect>
    </g>
    <text class="name" x="108" y="46">WEB REHAB</text>
    <text class="place" x="110" y="70">ST. LOUIS · MISSOURI</text>
  </svg>
{/if}

<style>
  .lockup {
    display: block;
    width: min(248px, 62vw);
    height: auto;
    overflow: visible;
  }

  .emblem {
    display: block;
    width: 2.6rem;
    height: 2.6rem;
  }

  .disc {
    fill: color-mix(in srgb, var(--color-accent) 16%, transparent);
  }

  .inner,
  .ring,
  .ticks,
  .pulse,
  .stitch {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .inner {
    stroke: color-mix(in srgb, var(--color-accent) 50%, transparent);
    stroke-width: 1.5;
  }

  .ring {
    stroke: var(--color-accent);
    stroke-width: 5;
  }

  .ticks {
    stroke: var(--color-text);
    stroke-width: 2.6;
  }

  .pulse {
    stroke: var(--color-accent);
    stroke-width: 3.5;
  }

  .stitch {
    stroke: var(--color-text);
    stroke-width: 3.2;
  }

  .node {
    fill: var(--color-text);
  }

  .name,
  .place {
    font-weight: 700;
  }

  .name {
    fill: var(--color-text);
    font-family: var(--font-display);
    font-size: 30px;
    letter-spacing: -0.8px;
  }

  .place {
    fill: var(--color-accent);
    font-family: var(--font-body);
    font-size: 12px;
    letter-spacing: 3.4px;
  }

  :global(html[data-agency-theme='nocturne']) .lockup,
  :global(html[data-agency-theme='nocturne']) .emblem {
    filter: drop-shadow(0 0 10px rgb(251 113 133 / 0.35));
  }

  :global(html[data-agency-theme='matrix']) .ring {
    stroke-dasharray: 8 5;
    stroke-linecap: butt;
  }

  :global(html[data-agency-theme='matrix']) .inner {
    stroke-dasharray: 2 4;
  }

  :global(html[data-agency-theme='matrix']) .name,
  :global(html[data-agency-theme='matrix']) .place,
  :global(html[data-agency-theme='blueprint']) .name,
  :global(html[data-agency-theme='blueprint']) .place {
    font-family: var(--font-mono);
  }

  :global(html[data-agency-theme='matrix']) .lockup,
  :global(html[data-agency-theme='matrix']) .emblem {
    filter: drop-shadow(0 0 8px rgb(74 222 128 / 0.45));
  }

  :global(html[data-agency-theme='cyan']) .ring {
    stroke-dasharray: 3 5;
  }

  :global(html[data-agency-theme='cyan']) .lockup,
  :global(html[data-agency-theme='cyan']) .emblem {
    filter: drop-shadow(0 0 10px rgb(56 189 248 / 0.4));
  }

  :global(html[data-agency-theme='paper']) .disc {
    fill: rgb(26 40 71 / 0.06);
  }

  :global(html[data-agency-theme='paper']) .ring,
  :global(html[data-agency-theme='paper']) .pulse {
    stroke: #1a2847;
  }

  :global(html[data-agency-theme='paper']) .stitch,
  :global(html[data-agency-theme='paper']) .place {
    stroke: #8f1d24;
    fill: #8f1d24;
  }

  :global(html[data-agency-theme='paper']) .stitch {
    fill: none;
  }

  :global(html[data-agency-theme='paper']) .node {
    fill: #8f1d24;
  }

  :global(html[data-agency-theme='blueprint']) .inner {
    stroke: #93c5fd;
    stroke-dasharray: 3 3;
  }

  :global(html[data-agency-theme='blueprint']) .ring,
  :global(html[data-agency-theme='blueprint']) .ticks {
    stroke: #eff6ff;
    stroke-dasharray: 5 4;
    stroke-linecap: butt;
  }

  :global(html[data-agency-theme='blueprint']) .pulse,
  :global(html[data-agency-theme='blueprint']) .stitch {
    stroke: #bfdbfe;
  }

  :global(html[data-agency-theme='blueprint']) .node {
    fill: #eff6ff;
  }
</style>
