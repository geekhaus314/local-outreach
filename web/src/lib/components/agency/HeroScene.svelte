<script lang="ts">
  import { onDestroy, onMount, tick } from 'svelte';
  import type {
    IcosahedronGeometry,
    Mesh,
    MeshBasicMaterial,
    PerspectiveCamera,
    Scene,
    WebGLRenderer
  } from 'three';

  let host: HTMLDivElement;
  let canvas: HTMLCanvasElement | undefined = $state();
  let reduced = $state(false);
  let visible = $state(false);

  let frame = 0;
  let renderer: WebGLRenderer | undefined;
  let scene: Scene | undefined;
  let camera: PerspectiveCamera | undefined;
  let mesh: Mesh | undefined;
  let geo: IcosahedronGeometry | undefined;
  let mat: MeshBasicMaterial | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let themeObserver: MutationObserver | undefined;
  let started = false;

  const pointer = { x: 0, y: 0, active: false };
  const drift = { x: 0, y: 0 };

  function readAccent(): number {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim();
    if (/^#([0-9a-f]{6})$/i.test(raw)) return Number.parseInt(raw.slice(1), 16);
    return 0xfb7185;
  }

  function applyThemeColor(): void {
    if (!mat) return;
    mat.color.setHex(readAccent());
  }

  function setPointerFromEvent(event: PointerEvent): void {
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside) {
      pointer.active = false;
      return;
    }
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    pointer.active = true;
  }

  async function startScene(): Promise<void> {
    if (started || reduced || !canvas || !host) return;
    started = true;

    const THREE = await import('three');

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 4.2;

    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    geo = new THREE.IcosahedronGeometry(1.35, 1);
    mat = new THREE.MeshBasicMaterial({
      color: readAccent(),
      wireframe: true,
      transparent: true,
      opacity: 0.42
    });
    mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    const resize = () => {
      if (!renderer || !camera || !host) return;
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    };
    resize();
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    themeObserver = new MutationObserver(applyThemeColor);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-agency-theme']
    });

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!mesh || !renderer || !scene || !camera) return;
      mesh.rotation.x += 0.0025;
      mesh.rotation.y += 0.0035;

      // Cursor-drift: none of Jake's HeroScene/HeroThree versions moved the
      // mesh away from the pointer, so this repulsion is added on top of his
      // rotating wireframe icosahedron.
      const targetX = pointer.active ? -pointer.x * 1.35 : 0;
      const targetY = pointer.active ? -pointer.y * 0.95 : 0;
      drift.x += (targetX - drift.x) * 0.08;
      drift.y += (targetY - drift.y) * 0.08;
      mesh.position.x = drift.x;
      mesh.position.y = drift.y;

      renderer.render(scene, camera);
    };
    tick();
  }

  function stopScene(): void {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    resizeObserver?.disconnect();
    themeObserver?.disconnect();
    geo?.dispose();
    mat?.dispose();
    renderer?.dispose();
    renderer = undefined;
    scene = undefined;
    camera = undefined;
    mesh = undefined;
    started = false;
  }

  onMount(() => {
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        visible = true;
        io.disconnect();
        void tick().then(() => startScene());
      },
      { rootMargin: '120px' }
    );
    io.observe(host);

    const onPointer = (event: PointerEvent) => setPointerFromEvent(event);
    const onLeave = () => {
      pointer.active = false;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerdown', onPointer, { passive: true });
    window.addEventListener('pointerup', onLeave, { passive: true });
    window.addEventListener('pointercancel', onLeave, { passive: true });
    host.addEventListener('pointerleave', onLeave);

    return () => {
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('pointerup', onLeave);
      window.removeEventListener('pointercancel', onLeave);
      host.removeEventListener('pointerleave', onLeave);
      stopScene();
    };
  });

  onDestroy(() => {
    stopScene();
  });
</script>

<div class="hero-scene" bind:this={host} aria-hidden="true">
  {#if reduced}
    <svg class="fallback" viewBox="0 0 200 200">
      <polygon
        points="100,18 168,58 168,142 100,182 32,142 32,58"
        fill="none"
        stroke="currentColor"
        stroke-width="1.4"
      />
      <polygon
        points="100,18 100,182 32,58 168,142 168,58 32,142"
        fill="none"
        stroke="currentColor"
        stroke-width="1.1"
      />
    </svg>
  {:else if visible}
    <canvas bind:this={canvas}></canvas>
  {/if}
</div>

<style>
  .hero-scene {
    position: absolute;
    inset: 0;
    overflow: visible;
    pointer-events: none;
    opacity: 0.95;
    color: var(--color-accent);
  }

  canvas,
  .fallback {
    width: 100%;
    height: 100%;
    display: block;
  }

  .fallback {
    opacity: 0.35;
    padding: 12%;
  }

  @media (max-width: 720px) {
    .hero-scene {
      opacity: 0.4;
    }
  }
</style>
