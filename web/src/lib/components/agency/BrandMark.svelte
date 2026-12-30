<script lang="ts">
  let {
    variant = 'lockup',
    title = 'Web Rehab STL'
  }: { variant?: 'lockup' | 'emblem'; title?: string } = $props();
</script>

{#if variant === 'emblem'}
  <svg class="emblem" viewBox="0 0 88 88" role="img" aria-label={title}>
    <path class="ring" d="M75.92 39.63A34 34 0 1 1 60.02 13.17"></path>
    <path class="ticks" d="M42 6v8M42 70v8M6 42h8M70 42h8"></path>
    <path class="pulse" d="M16 46h10l4-1 4-16 6 32 5-22 4 7h19"></path>
    <path class="stitch" d="M61.15 25.93 74.94 14.36M65.18 32.63 81.87 25.89"></path>
    <rect class="node" x="13.2" y="43.2" width="5.6" height="5.6"></rect>
    <rect class="node" x="65.2" y="43.2" width="5.6" height="5.6"></rect>
  </svg>
{:else}
  <svg class="lockup" viewBox="0 0 468 88" role="img" aria-label={title}>
    <g transform="translate(2 2)">
      <path class="ring" d="M75.92 39.63A34 34 0 1 1 60.02 13.17"></path>
      <path class="ticks" d="M42 6v8M42 70v8M6 42h8M70 42h8"></path>
      <path class="pulse" d="M16 46h10l4-1 4-16 6 32 5-22 4 7h19"></path>
      <path class="stitch" d="M61.15 25.93 74.94 14.36M65.18 32.63 81.87 25.89"></path>
      <rect class="node" x="13.2" y="43.2" width="5.6" height="5.6"></rect>
      <rect class="node" x="65.2" y="43.2" width="5.6" height="5.6"></rect>
    </g>
    <text class="name" x="108" y="46">Web Rehab</text>
    <text class="place" x="110" y="70">ST. LOUIS · REPAIR STUDIO</text>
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
    width: 2.4rem;
    height: 2.4rem;
  }

  .ring,
  .ticks,
  .pulse,
  .stitch {
    fill: none;
    stroke-linecap: butt;
    stroke-linejoin: miter;
  }

  .ring {
    stroke: var(--color-text);
    stroke-width: 5;
  }

  .ticks {
    stroke: var(--color-text);
    stroke-width: 2.4;
  }

  .pulse {
    stroke: var(--color-accent);
    stroke-width: 3.4;
    stroke-linecap: square;
  }

  .stitch {
    stroke: var(--color-brand);
    stroke-width: 3.2;
  }

  .node {
    fill: var(--color-brand);
  }

  .name,
  .place {
    font-weight: 700;
  }

  .name {
    fill: var(--color-text);
    font-family: var(--font-display);
    font-size: 30px;
    letter-spacing: -0.6px;
  }

  .place {
    fill: var(--color-accent);
    font-family: var(--font-body);
    font-size: 12px;
    letter-spacing: 3.2px;
  }
</style>
