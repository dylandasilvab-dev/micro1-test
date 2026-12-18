/**
 * Hero 3D: the voxel range, three peaks for micro1's three products.
 *
 * Why it exists: loose cubes drift in from the left (raw, unstructured data)
 * and lock into three peaks (structured, verified training data): Realm,
 * Cortex and Robotics, each capped in its product colour and labelled by a
 * pill that links to its section. That is micro1's pitch, and the page's map,
 * in one picture. A spectral scan sweeps across the voxels the way the beam
 * crosses the summits, and the cubes under the cursor swell gently, so the
 * data reads as live rather than a render. Hovering a pill (or its peak) lifts
 * that peak and highlights the pill.
 *
 * Scroll away and the range comes apart again: the summit goes first, the cubes
 * lift and scatter like data released downstream, which hands over to the flow.
 *
 * Cost: one InstancedMesh for the mountain shell (only voxels that can be
 * seen), one for the drifting cubes. The scan and the cursor lift run in the
 * vertex/fragment shader, so the CPU only animates the few hundred loose cubes.
 */
import * as THREE from 'three';
import { token } from './lazy';
import { adaptivePixelRatio } from './quality';

interface Peak {
  /** Which product pill labels this peak (index into the pills), if any. */
  product?: number;
  /** Horizontal position across the stage, 0 (left) to 1 (right). */
  u: number;
  /** Depth offset in voxels; negative is further back. */
  z: number;
  /** Height in voxels. */
  h: number;
  /** Footprint radius in voxels. */
  r: number;
}

/** Three product peaks (Cortex, the human-data core, is the summit) and low foothills. */
const PEAKS: Peak[] = [
  { product: 0, u: 0.33, z: -6, h: 36, r: 29 }, // Realm
  { product: 1, u: 0.525, z: 0, h: 50, r: 36 }, // Cortex
  { product: 2, u: 0.72, z: -6, h: 38, r: 29 }, // Robotics
  { u: 0.43, z: 12, h: 18, r: 19 },
  { u: 0.62, z: 12, h: 17, r: 19 },
  { u: 0.2, z: -4, h: 12, r: 15 },
  { u: 0.86, z: -2, h: 13, r: 17 },
];
/** Product colours for the peak caps, in pill order. */
const HUES = ['--c-realm', '--c-cortex', '--c-orange'];

const SPAN = 176; // stage width in voxels
const DEPTH = 58;
const DRIFTERS = 420;

function prng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface HeroScene {
  dispose(): void;
}

/**
 * `frame` is the stage the mountain is composed for. The canvas itself covers
 * the whole hero, so when the range scatters on scroll the cubes can fly past
 * the stage's edges instead of being cut off by them (camera.setViewOffset keeps
 * the mountain framed on the stage).
 */
export function mountHeroScene(
  canvas: HTMLCanvasElement,
  opts: {
    frame: HTMLElement;
    coarse: boolean;
    onReady: () => void;
    pills?: HTMLElement[];
    /** When the assembly starts, in performance.now() time (e.g. as the intro cover lifts). */
    startAt?: number;
    /** Phones: the scene takes over from the poster mid-page, so it starts already built, at a lower pixel ratio. */
    prebuilt?: boolean;
  },
): HeroScene {
  const pills = opts.pills ?? [];
  const rand = prng(11);
  const step = opts.coarse ? 2 : 1; // phones: half the grid resolution

  // --- Heightfield ------------------------------------------------------------
  const nx = Math.floor(SPAN / step);
  const nz = Math.floor(DEPTH / step);
  const heights = new Float32Array(nx * nz);
  const owner = new Int8Array(nx * nz).fill(-1); // product peak that forms each column
  const toX = (ix: number) => ix * step - SPAN / 2 + step / 2;
  const toZ = (iz: number) => iz * step - DEPTH / 2 + step / 2;

  for (let ix = 0; ix < nx; ix++) {
    for (let iz = 0; iz < nz; iz++) {
      const x = toX(ix);
      const z = toZ(iz);
      let h = 0;
      let near = 0;
      let own = -1;
      for (const p of PEAKS) {
        const px = (p.u - 0.535) * SPAN;
        // Elliptical footprint, a little shallower front to back.
        const d = Math.hypot(x - px, (z - p.z) * 1.35) / p.r;
        const ph = d < 1 ? p.h * Math.pow(1 - d, 1.35) : 0;
        if (ph > h) {
          h = ph;
          own = p.product ?? -1;
        }
        near = Math.max(near, 1 - d / 1.7);
      }
      owner[ix * nz + iz] = own;
      // Ragged surface so it reads as stacked cubes, not a cone; flat ground stays flat.
      h += (rand() - 0.5) * 3 * Math.min(1, h / 8);
      // Around the foot, single cubes scatter out so the range sits on the ground.
      if (h < 1.2) h = rand() < near * 0.9 ? 1 : 0;
      // Thin the range out at the far left, where it dissolves into loose data.
      const u = (x + SPAN / 2) / SPAN;
      if (u < 0.3 && rand() > u / 0.3) h = 0;
      heights[ix * nz + iz] = Math.max(0, Math.round(h / step));
    }
  }

  // Only voxels that can be seen: from the lowest neighbour up to the top.
  const voxels: number[] = [];
  const voxelOwner: number[] = [];
  const H = (ix: number, iz: number) =>
    ix < 0 || iz < 0 || ix >= nx || iz >= nz ? 0 : heights[ix * nz + iz];
  for (let ix = 0; ix < nx; ix++) {
    for (let iz = 0; iz < nz; iz++) {
      const h = H(ix, iz);
      if (h <= 0) continue;
      const low = Math.min(H(ix - 1, iz), H(ix + 1, iz), H(ix, iz - 1), H(ix, iz + 1), h - 1);
      for (let iy = Math.max(0, low); iy < h; iy++) {
        voxels.push(toX(ix), iy * step + step / 2, toZ(iz));
        voxelOwner.push(owner[ix * nz + iz]);
      }
    }
  }
  const count = voxels.length / 3;

  // --- Renderer, camera, light ------------------------------------------------
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !opts.coarse,
    alpha: true,
    powerPreference: 'high-performance',
  });
  // The canvas is hero-sized, so it gets a slightly lower pixel-ratio cap than the 1.75 default.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.prebuilt ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(22, 2.18, 10, 2000);
  const target = new THREE.Vector3(0, 19, 0);

  // Low fill and a strong key light, so shaded faces fall away to near-black like the design.
  scene.add(new THREE.HemisphereLight(0xffffff, 0x14151a, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 3.6);
  sun.position.set(-90, 160, 25);
  scene.add(sun);

  // --- Shader: spectral scan + cursor lift ------------------------------------
  const uniforms = {
    uTime: { value: 0 },
    uScan: { value: -999 },
    uPointer: { value: new THREE.Vector2(9999, 9999) },
    uLift: { value: 0 },
    // One swell per product peak, raised by its pill (set once the peaks are placed).
    uPeaks: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] },
    uPeakLift: { value: new THREE.Vector3() },
    uBuild: { value: 0 },
    uScatter: { value: 0 },
    uSky: { value: new THREE.Color(token('--c-sky') || '#7bb6e5') },
    uLavender: { value: new THREE.Color(token('--c-lavender') || '#bcb0df') },
    uPeach: { value: new THREE.Color(token('--c-peach') || '#e9ba97') },
  };

  const voxelColor = token('--c-voxel') || '#9a9ca4';
  const material = new THREE.MeshLambertMaterial({ color: voxelColor });
  material.defines = { USE_BUILD: '' };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec2 uPointer;
        uniform float uLift;
        uniform vec2 uPeaks[3];
        uniform vec3 uPeakLift;
        varying vec3 vWorld;
        varying float vUp;
        uniform float uTime;
        #ifdef USE_BUILD
          attribute float aDelay;
          attribute vec3 aFrom;
          attribute vec4 aScatter;
          uniform float uBuild;
          uniform float uScatter;
        #endif`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_BUILD
          // Assembly: each cube streams in from the loose data on the left.
          float bp = clamp((uBuild - aDelay) / 1.1, 0.0, 1.0);
          float be = 1.0 - pow(1.0 - bp, 3.0);
          transformed *= min(1.0, bp * 5.0) * mix(0.35, 1.0, be);
          transformed += aFrom * (1.0 - be);
          // Scroll dispersal: higher cubes let go first, drift up and out, and shrink.
          float sp = clamp(uScatter * 1.8 - aScatter.w, 0.0, 1.0);
          float se = sp * sp * (3.0 - 2.0 * sp);
          transformed *= 1.0 - se * 0.7;
          transformed += aScatter.xyz * se * 64.0
            + vec3(sin(uTime * 0.7 + aScatter.w * 9.0), cos(uTime * 0.5 + aScatter.w * 7.0), 0.0) * se * 1.6;
        #endif
        #ifdef USE_INSTANCING
          vec3 base = instanceMatrix[3].xyz;
          // A wide, low swell rather than a sharp bump, so the lift reads as a gentle response.
          float near = 1.0 - smoothstep(5.0, 28.0, distance(base.xz, uPointer));
          float lift = uLift * near * near;
          // A hovered pill raises its own peak with the same swell, eased in and out on its own.
          for (int k = 0; k < 3; k++) {
            float pn = 1.0 - smoothstep(5.0, 28.0, distance(base.xz, uPeaks[k]));
            lift += uPeakLift[k] * pn * pn;
          }
          // Lift scales with height, so peaks rise more than the foothills.
          transformed.y += lift * (1.6 + base.y * 0.1) / max(instanceMatrix[1].y, 0.001);
          vWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
          vUp = objectNormal.y;
        #else
          vUp = objectNormal.y;
          vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
        #endif`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uScan;
        uniform vec3 uSky;
        uniform vec3 uLavender;
        uniform vec3 uPeach;
        varying vec3 vWorld;
        varying float vUp;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `// Darker toward the ground and in the valleys, like the design's render.
        outgoingLight *= mix(0.42, 1.1, smoothstep(0.0, 46.0, vWorld.y));
        // A spectral glint sweeping diagonally across the cube tops.
        float d = (vWorld.x + vWorld.y * 0.6 - uScan) / 7.0;
        float band = exp(-d * d) * smoothstep(0.4, 1.0, vUp);
        vec3 spectrum = d < 0.0 ? mix(uSky, uLavender, clamp(d + 1.0, 0.0, 1.0)) : mix(uLavender, uPeach, clamp(d, 0.0, 1.0));
        outgoingLight = mix(outgoingLight, spectrum * 1.2, band * 0.8);
        #include <opaque_fragment>`,
      );
  };

  const box = new THREE.BoxGeometry(1, 1, 1);
  const mountainGeo = box.clone();
  const delays = new Float32Array(count);
  const from = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const x = voxels[i * 3];
    const y = voxels[i * 3 + 1];
    delays[i] = 0.15 + ((x + SPAN / 2) / SPAN) * 1.5 + (y / 60) * 0.6 + rand() * 0.35;
    from[i * 3] = -30 - rand() * 70;
    from[i * 3 + 1] = 4 + rand() * 34;
    from[i * 3 + 2] = (rand() - 0.5) * 30;
  }
  // Scatter direction (xyz) and release threshold (w): summit first, foothills last.
  const scatter = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const x = voxels[i * 3];
    const y = voxels[i * 3 + 1];
    const a = rand() * Math.PI * 2;
    // Out to the sides, up, and toward the viewer, so the cloud spreads across the whole screen.
    scatter[i * 4] = (x / SPAN) * 1.6 + Math.cos(a) * 0.6;
    scatter[i * 4 + 1] = 0.3 + rand() * 1.3;
    scatter[i * 4 + 2] = Math.sin(a) * 0.5 + 0.55 + rand() * 0.6;
    scatter[i * 4 + 3] = (1 - Math.min(1, y / 54)) * 0.65 + rand() * 0.25;
  }
  mountainGeo.setAttribute('aDelay', new THREE.InstancedBufferAttribute(delays, 1));
  mountainGeo.setAttribute('aScatter', new THREE.InstancedBufferAttribute(scatter, 4));
  mountainGeo.setAttribute('aFrom', new THREE.InstancedBufferAttribute(from, 3));
  const mountain = new THREE.InstancedMesh(mountainGeo, material, count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const tint = new THREE.Color();
  const hue = new THREE.Color();
  const hues = HUES.map((t) => new THREE.Color(token(t) || '#888'));
  const productPeaks = PEAKS.filter((pk) => pk.product !== undefined).sort(
    (a, b) => a.product! - b.product!,
  );
  const cube = step * 0.84; // the gap between cubes gives the voxel texture
  for (let i = 0; i < count; i++) {
    p.set(voxels[i * 3], voxels[i * 3 + 1], voxels[i * 3 + 2]);
    s.setScalar(cube * (0.92 + rand() * 0.12));
    m.compose(p, q, s);
    mountain.setMatrixAt(i, m);
    // Mostly mid greys, with a scattering of near-black cubes for the design's contrast.
    const r = rand();
    const v =
      r < 0.16 ? 0.12 + rand() * 0.14 : r < 0.34 ? 0.38 + rand() * 0.18 : 0.72 + rand() * 0.34;
    tint.setRGB(v, v, v);
    // Each product peak is capped in its colour, fading in over the upper half.
    const own = voxelOwner[i];
    if (own >= 0) {
      const k = Math.min(1, Math.max(0, (voxels[i * 3 + 1] / productPeaks[own].h - 0.55) / 0.4));
      const cap = k * k * (3 - 2 * k) * 0.75;
      hue.copy(hues[own]).multiplyScalar(0.85 + v * 0.35);
      tint.lerp(hue, cap);
    }
    mountain.setColorAt(i, tint);
  }
  mountain.instanceMatrix.needsUpdate = true;
  scene.add(mountain);

  // --- Loose cubes drifting in from the left ---------------------------------
  const driftMaterial = new THREE.MeshLambertMaterial({ color: voxelColor });
  const drifters = new THREE.InstancedMesh(box, driftMaterial, DRIFTERS);
  const drift = Array.from({ length: DRIFTERS }, () => ({
    x0: -SPAN * 0.55 + rand() * SPAN * 0.42,
    y: rand() < 0.65 ? rand() * 3 : 2 + rand() * 18,
    z: (rand() - 0.5) * DEPTH * 0.9,
    size: step * (0.45 + rand() * 0.5),
    speed: 1.2 + rand() * 2.6,
    phase: rand() * Math.PI * 2,
    spin: (rand() - 0.5) * 0.6,
  }));
  drift.forEach((_, i) => {
    const v = rand() < 0.25 ? 0.15 + rand() * 0.2 : 0.6 + rand() * 0.35;
    drifters.setColorAt(i, tint.setRGB(v, v, v));
  });
  scene.add(drifters);

  const driftLength = SPAN * 0.42;
  const euler = new THREE.Euler();
  function layoutDrifters(t: number) {
    // They grow in over the first half second of the intro clock (hidden before it starts).
    const intro = Math.min(1, Math.max(0, t / 0.5));
    for (let i = 0; i < DRIFTERS; i++) {
      const d = drift[i];
      // Each cube travels right, shrinking as it is absorbed, then loops.
      const k = ((t * d.speed) / driftLength + d.phase / (Math.PI * 2)) % 1;
      const x = d.x0 + k * driftLength;
      const fade = Math.min(1, k * 6) * (1 - Math.pow(k, 4));
      p.set(x, d.y + Math.sin(t * 0.8 + d.phase) * 0.6, d.z);
      q.setFromEuler(euler.set(t * d.spin, t * d.spin * 0.7 + d.phase, 0));
      s.setScalar(d.size * Math.max(0, fade) * intro * (1 - uniforms.uScatter.value));
      m.compose(p, q, s);
      drifters.setMatrixAt(i, m);
    }
    drifters.instanceMatrix.needsUpdate = true;
  }

  // --- Pointer ----------------------------------------------------------------
  // cx/cy: the last mouse position in client px, kept so hover and the swell stay right
  // while the page scrolls under a still cursor (no pointer events fire then).
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, inside: false, mouse: false, cx: -1e4, cy: -1e4 };
  // Where the cursor meets the ground. The lift centre eases toward it each frame, so
  // the swell trails the cursor softly instead of snapping cubes up and down.
  const liftTarget = new THREE.Vector2(9999, 9999);
  // The pill under the cursor or focused by keyboard raises its peak.
  let focus: number | null = null;
  let keyFocus: number | null = null;
  const peakXZ = productPeaks.map((pk) => new THREE.Vector2((pk.u - 0.535) * SPAN, pk.z));
  peakXZ.forEach((v, i) => uniforms.uPeaks.value[i]?.copy(v));
  // Each peak's lift is a critically damped spring toward 0 or 1: it eases in and out the
  // same way up and down, and reverses without a jolt if the hover changes mid-way.
  const peakP = [0, 0, 0];
  const peakV = [0, 0, 0];
  const PEAK_W = 7; // spring stiffness: settles in about 0.7s
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -18);
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hit = new THREE.Vector3();
  const onPointer = (e: PointerEvent) => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    pointer.mouse = e.pointerType === 'mouse';
    pointer.cx = e.clientX;
    pointer.cy = e.clientY;
  };
  // Leaving the window drops the hover.
  const onOut = (e: PointerEvent) => {
    if (!e.relatedTarget) pointer.cx = pointer.cy = -1e4;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('pointerout', onOut, { passive: true });
  /** Where the cursor meets the ground, from the stored cursor position (run each frame). */
  function trackCursor(f: DOMRect) {
    pointer.inside = pointer.mouse && pointer.cy > f.top - 40 && pointer.cy < f.bottom;
    if (!pointer.inside) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((pointer.cx - r.left) / r.width) * 2 - 1, -((pointer.cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(ground, hit)) return;
    liftTarget.set(hit.x, hit.z);
    // Entering from outside: start the swell under the cursor, not sweeping in from afar.
    if (uniforms.uLift.value < 0.05) uniforms.uPointer.value.copy(liftTarget);
  }

  // --- Product pills: pinned above each summit ----------------------------------
  const summit = new THREE.Vector3();
  const view = { w: 1, h: 1, ox: 0, oy: 0 };
  const placed = pills.map(() => ({ x: NaN, y: NaN }));
  const pillOff: Array<() => void> = [];
  // Mouse hover is hit-tested every frame against the pills' boxes (see frame()), not taken
  // from enter/leave events: those go stale when a pill scrolls away from under a still
  // cursor, which left a peak stuck or unresponsive after scrolling. Keyboard focus is
  // event driven, and only counts when the focus ring shows (not after a mouse click).
  const pillLinks = pills.map((li) => li.querySelector<HTMLElement>('a') ?? li);
  pillLinks.forEach((link, i) => {
    const on = () => {
      if (link.matches(':focus-visible')) keyFocus = i;
    };
    const off = () => {
      if (keyFocus === i) keyFocus = null;
    };
    link.addEventListener('focus', on);
    link.addEventListener('blur', off);
    pillOff.push(() => {
      link.removeEventListener('focus', on);
      link.removeEventListener('blur', off);
    });
  });
  function hoveredPill(): number | null {
    if (!pointer.mouse) return null;
    for (let i = 0; i < pillLinks.length; i++) {
      if (!pills[i].classList.contains('is-in')) continue;
      const r = pillLinks[i].getBoundingClientRect();
      if (
        pointer.cx >= r.left &&
        pointer.cx <= r.right &&
        pointer.cy >= r.top &&
        pointer.cy <= r.bottom
      )
        return i;
    }
    return null;
  }
  /** Projects each summit to the stage and moves its pill there (only when it has moved). */
  function placePills() {
    scene.updateMatrixWorld();
    productPeaks.forEach((pk, i) => {
      const pill = pills[i];
      if (!pill) return;
      summit
        .set((pk.u - 0.535) * SPAN, pk.h + 3, pk.z)
        .applyMatrix4(scene.matrixWorld)
        .project(camera);
      const x = ((summit.x + 1) / 2) * view.w + view.ox;
      const y = ((1 - summit.y) / 2) * view.h + view.oy;
      if (Math.abs(x - placed[i].x) < 0.3 && Math.abs(y - placed[i].y) < 0.3) return;
      placed[i] = { x, y };
      pill.style.setProperty('--x', `${x.toFixed(1)}px`);
      pill.style.setProperty('--y', `${y.toFixed(1)}px`);
    });
  }
  // Pills rise in as their summit finishes building (same timing as the cube delays).
  const pillAt = productPeaks.map((pk) => 0.15 + pk.u * 1.5 + (pk.h / 60) * 0.6 + 1.2);
  let hot: number | null = null;
  let lastGone = -1;
  const pillHost = pills[0]?.parentElement ?? null;

  // --- Sizing -----------------------------------------------------------------
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const c = canvas.getBoundingClientRect();
    const f = opts.frame.getBoundingClientRect();
    if (!w || !h || !f.width || !f.height) return;
    renderer.setSize(w, h, false);
    // The camera is composed for the stage; the canvas is a larger window around it.
    camera.aspect = f.width / f.height;
    camera.setViewOffset(f.width, f.height, c.left - f.left, c.top - f.top, w, h);
    // Fit the range's width to the stage: closer on wide screens.
    const halfW = SPAN * 0.44;
    const fovX = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    const dist = halfW / Math.tan(fovX / 2);
    camera.position.set(0, target.y + dist * 0.3, dist);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    Object.assign(view, { w, h, ox: c.left - f.left, oy: c.top - f.top });
    placed.forEach((p) => (p.x = NaN));
    if (pills.length) placePills();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  ro.observe(opts.frame);
  resize();
  // Slower GPUs step the pixel ratio down rather than drop frames.
  const quality = adaptivePixelRatio(renderer, resize);

  /** 0 until the stage is fully in view, 1 once it has mostly scrolled past. */
  const scatterFor = (f: DOMRect) =>
    Math.min(1, Math.max(0, (window.innerHeight * 0.32 - f.top) / (f.height * 1.05)));

  // --- Loop (only while on screen) -------------------------------------------
  // Prebuilt (phones): start past the assembly, so the range appears whole, like the poster it replaces.
  // Otherwise the clock starts below zero until `startAt`, so no cube moves under the cover.
  let elapsed = opts.prebuilt ? 8 : Math.min(0, (performance.now() - (opts.startAt ?? 0)) / 1000);
  let last = 0;
  let running = false;
  let raf = 0;

  function frame(now: number) {
    const dt = Math.min((now - (last || now)) / 1000, 0.1);
    elapsed += dt;
    last = now;
    // Frame-rate independent easing: the same feel at 60 Hz and on 120 Hz displays.
    const ease = (rate: number) => 1 - Math.exp(-dt * rate);
    const t = elapsed;
    uniforms.uTime.value = t;
    uniforms.uBuild.value = t;
    // Scan sweeps across every 7s, starting off the left edge.
    const cycle = (t % 7) / 7;
    uniforms.uScan.value = -SPAN * 0.7 + cycle * SPAN * 1.4;
    // 0 until the stage is fully in view, 1 once it has mostly scrolled past.
    const f = opts.frame.getBoundingClientRect();
    trackCursor(f);
    // Pills only respond while the range is whole (they fade out with it on scroll).
    const whole = uniforms.uScatter.value < 0.1;
    focus = whole ? (keyFocus ?? hoveredPill()) : null;
    // A hovered pill's peak rises and settles back on the same spring; the cursor swell
    // steps aside meanwhile.
    for (let i = 0; i < 3; i++) {
      const goal = focus === i ? 1 : 0;
      // Small fixed substeps keep the spring stable at any frame rate.
      for (let left = dt; left > 0; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120);
        peakV[i] += (PEAK_W * PEAK_W * (goal - peakP[i]) - 2 * PEAK_W * peakV[i]) * h;
        peakP[i] += peakV[i] * h;
      }
      uniforms.uPeakLift.value.setComponent(i, Math.max(0, peakP[i]) * 1.5);
    }
    uniforms.uLift.value +=
      ((pointer.inside && focus === null ? 1.5 : 0) - uniforms.uLift.value) * ease(3.6);
    uniforms.uPointer.value.lerp(liftTarget, ease(2.2));
    const scrollTarget = scatterFor(f);
    uniforms.uScatter.value += (scrollTarget - uniforms.uScatter.value) * ease(7.5);

    pointer.x += (pointer.tx - pointer.x) * ease(2.4);
    pointer.y += (pointer.ty - pointer.y) * ease(2.4);
    scene.rotation.y = pointer.x * 0.06 + Math.sin(t * 0.15) * 0.015;
    scene.rotation.x = pointer.y * 0.015;

    if (pills.length) {
      // The pill over the peak under the swell lights up, whether you hover the pill or the peak.
      let next: number | null = focus;
      if (next === null && pointer.inside && uniforms.uLift.value > 0.4) {
        peakXZ.forEach((c, i) => {
          if (liftTarget.distanceTo(c) < productPeaks[i].r * 0.7) next = i;
        });
      }
      if (next !== hot) {
        pills.forEach((pl, i) => pl.classList.toggle('is-hot', i === next));
        hot = next;
      }
      pills.forEach((pl, i) => {
        if (t > pillAt[i]) pl.classList.add('is-in');
      });
      // Pills leave with the summits when the range scatters on scroll.
      const gone = Math.round(Math.min(1, uniforms.uScatter.value * 3) * 100) / 100;
      if (gone !== lastGone && pillHost) {
        pillHost.style.setProperty('--gone', String(gone));
        pillHost.classList.toggle('is-gone', gone > 0.95);
        lastGone = gone;
      }
      if (gone < 1) placePills();
    }

    layoutDrifters(t);
    renderer.render(scene, camera);
    quality(dt);
    if (running) raf = requestAnimationFrame(frame);
  }

  // First draw right away, on or off screen, so the scene is compiled and ready (and the
  // poster can go) even if the visitor has already scrolled past the hero.
  if (opts.prebuilt) {
    // Taking over mid-scroll: draw the range built and already as scattered as the page is.
    uniforms.uBuild.value = elapsed;
    uniforms.uTime.value = elapsed;
    uniforms.uScatter.value = scatterFor(opts.frame.getBoundingClientRect());
  }
  layoutDrifters(elapsed);
  renderer.render(scene, camera);
  opts.onReady();

  const vis = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !running) {
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    } else if (!entry.isIntersecting && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  });
  vis.observe(canvas);

  return {
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      vis.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('pointerout', onOut);
      pillOff.forEach((fn) => fn());
      box.dispose();
      mountainGeo.dispose();
      material.dispose();
      driftMaterial.dispose();
      mountain.dispose();
      drifters.dispose();
      renderer.dispose();
    },
  };
}
