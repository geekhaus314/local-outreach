<script lang="ts">
  let {
    variant = 'lockup',
    title = 'Web Rehab STL'
  }: { variant?: 'lockup' | 'emblem'; title?: string } = $props();
</script>

{#snippet mark()}
  <g class="mark">
    <path class="shard shard-a" d="M18 22 34 14 40 30 24 38Z"></path>
    <path class="shard shard-b" d="M48 12 70 20 64 38 44 32Z"></path>
    <path class="shard shard-c" d="M14 46 32 42 36 62 16 68Z"></path>
    <path class="shard shard-d" d="M46 44 72 40 76 64 50 70Z"></path>
    <path class="shard shard-e" d="M28 68 48 64 52 82 30 84Z"></path>
    <path class="crack" d="M40 18 36 34 44 48 38 66 46 80"></path>
    <path class="stitch" d="M30 36 50 30M28 50 54 46M32 64 52 60"></path>
    <path class="web" d="M22 28 66 26M20 54 70 52M34 18 58 78"></path>
    <circle class="node" cx="36" cy="34" r="2.4"></circle>
    <circle class="node" cx="44" cy="48" r="2.4"></circle>
    <circle class="node" cx="38" cy="66" r="2.4"></circle>
  </g>
{/snippet}

{#if variant === 'emblem'}
  <svg class="emblem" viewBox="0 0 88 88" role="img" aria-label={title}>
    {@render mark()}
  </svg>
{:else}
  <svg class="lockup" viewBox="0 0 420 88" role="img" aria-label={title}>
    <g transform="translate(2 2)">{@render mark()}</g>
    <text class="name" x="100" y="42">WEB REHAB</text>
    <text class="place" x="102" y="66">STL · REPAIR</text>
  </svg>
{/if}

<style>
  .lockup {
    display: block;
    width: min(220px, 58vw);
    height: auto;
    overflow: visible;
  }

  .emblem {
    display: block;
    width: 2.35rem;
    height: 2.35rem;
  }

  .shard,
  .crack,
  .stitch,
  .web {
    fill: none;
    stroke-linejoin: miter;
    stroke-linecap: square;
  }

  .shard {
    fill: color-mix(in srgb, var(--color-accent) 16%, transparent);
    stroke: var(--color-text);
    stroke-width: 2.2;
  }

  .crack {
    stroke: var(--color-accent);
    stroke-width: 2.8;
  }

  .stitch {
    stroke: var(--color-accent);
    stroke-width: 2.4;
  }

  .web {
    stroke: color-mix(in srgb, var(--color-text) 55%, transparent);
    stroke-width: 1.2;
  }

  .node {
    fill: var(--color-accent);
  }

  .name,
  .place {
    font-weight: 700;
  }

  .name {
    fill: var(--color-text);
    font-family: var(--font-display);
    font-size: 28px;
    letter-spacing: 0.04em;
  }

  .place {
    fill: var(--color-accent);
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.22em;
  }

  :global(html[data-agency-theme='matrix']) .shard,
  :global(html[data-agency-theme='matrix']) .crack,
  :global(html[data-agency-theme='matrix']) .stitch {
    stroke-linecap: butt;
  }

  :global(html[data-agency-theme='matrix']) .name,
  :global(html[data-agency-theme='matrix']) .place,
  :global(html[data-agency-theme='blueprint']) .name,
  :global(html[data-agency-theme='blueprint']) .place {
    font-family: var(--font-mono);
  }

  :global(html[data-agency-theme='paper']) .shard {
    fill: rgb(26 40 71 / 0.06);
    stroke: #1a2847;
  }

  :global(html[data-agency-theme='paper']) .crack,
  :global(html[data-agency-theme='paper']) .stitch,
  :global(html[data-agency-theme='paper']) .node {
    stroke: #8f1d24;
    fill: #8f1d24;
  }

  :global(html[data-agency-theme='paper']) .crack,
  :global(html[data-agency-theme='paper']) .stitch {
    fill: none;
  }

  :global(html[data-agency-theme='blueprint']) .shard {
    stroke-dasharray: 4 3;
  }

  :global(html[data-agency-theme='cyan']) .shard {
    fill: rgb(56 189 248 / 0.12);
  }
</style>
