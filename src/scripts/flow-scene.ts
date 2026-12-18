/**
 * Flow 3D: datapoints streaming through micro1's four gates.
 *
 * Why it exists: the section says every datapoint passes four gates before it
 * ships. Here you watch it happen. Loose grey points converge from the left and
 * each gate does its own job to them:
 *   Draft (flow-gen)    the model generates: new points are born, raw grey data turns white.
 *   Decide (expert)     the expert rejects some: they drop out of the stream and fade.
 *   Check (flow-qc)     QC inspects (a jitter) and sends findings back to the expert:
 *                       amber points loop back to Decide, then go through again.
 *   Sign off (reviewer) a flash, and the point takes its product's colour.
 * Then they fan out into the Realm, Cortex and Robotics lanes. Hovering a
 * product pill brings its lane forward.
 *
 * Every point's position is computed in the vertex shader from its seed, the
 * clock and the scroll progress, so the CPU does no per-particle work.
 */
import * as THREE from 'three';
import { adaptivePixelRatio } from './quality';

export type Lane = 'realm' | 'cortex' | 'robotics';

const LANES: { id: Lane; y: number; a: string; b: string }[] = [
  { id: 'realm', y: 0.2, a: '#38c6f4', b: '#3341f5' },
  { id: 'cortex', y: 0.49, a: '#9b7bff', b: '#f25fb8' },
  { id: 'robotics', y: 0.8, a: '#ffc53d', b: '#f06a2a' },
];

/** Stage x positions (0–1) of the gate band and the four gates, from the Figma frame. */
const GATE_IN = 0.4306;
const GATE_OUT = 0.5972;
const G = [0.4306, 0.4859, 0.5411, 0.5949].map((g) => g.toFixed(4));
/** Amber for findings sent back to the expert (the Robotics hue, which reads on black). */
const FINDING = '1.0, 0.77, 0.24';

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uAspect;
  uniform float uPixel;
  uniform float uFocus;
  uniform vec3 uLaneY;
  attribute vec4 aSeed;   // x: start y, y: speed, z: phase, w: jitter
  attribute float aLane;  // 0, 1, 2
  attribute vec3 aColA;
  attribute vec3 aColB;
  varying vec3 vColor;
  varying float vAlpha;

  float ease(float t) { return t * t * (3.0 - 2.0 * t); }

  void main() {
    float r1 = fract(aSeed.w * 7.13 + aSeed.z * 2.37);
    float r2 = fract(aSeed.x * 5.31 + aSeed.w * 1.73);
    float r3 = fract(aSeed.z * 13.7 + aSeed.x * 3.11);
    float rejected = step(r1, 0.14);                     // the expert says no
    float looper = step(r3, 0.12) * (1.0 - rejected);    // QC finding: back to the expert
    float born = step(0.75, r2);                         // generated at Draft

    // Where along the path (0 = left edge, 1 = end of the lane) this point is. Points that
    // loop back travel a longer path: Check -> Decide (the loop), then Decide -> Check again.
    const float LOOP = 0.07;
    const float BACK = ${G[2]} - ${G[1]};
    float t = fract(aSeed.z + uTime * aSeed.y * 0.035);
    float u = pow(t, 0.8) * (1.0 + looper * (LOOP + BACK));
    float x = u;
    float lp = -1.0;
    if (looper > 0.5 && u > ${G[2]}) {
      if (u < ${G[2]} + LOOP) {
        lp = (u - ${G[2]}) / LOOP;
        x = mix(${G[2]}, ${G[1]}, ease(lp));
      } else {
        x = u - LOOP - BACK;
      }
    }

    float laneY = aLane < 0.5 ? uLaneY.x : (aLane < 1.5 ? uLaneY.y : uLaneY.z);
    float band = 0.5 + (aSeed.w - 0.5) * 0.1;
    float y;
    if (x < ${GATE_IN.toFixed(4)}) {
      // Converge: wide on the left, squeezed into the gate band.
      float k = ease(clamp(x / ${GATE_IN.toFixed(4)}, 0.0, 1.0));
      float wave = sin(x * 18.0 + aSeed.z * 40.0 + uTime * 0.6) * 0.035 * (1.0 - k);
      y = mix(aSeed.x, band, k) + wave;
    } else if (x < ${GATE_OUT.toFixed(4)}) {
      y = band;
    } else {
      // Fan out into the product lane.
      float k = ease(clamp((x - ${GATE_OUT.toFixed(4)}) / 0.34, 0.0, 1.0));
      y = mix(band, laneY + (aSeed.w - 0.5) * 0.12, k);
    }

    // A short pulse as a point crosses each gate.
    float g1 = exp(-pow((x - ${G[0]}) / 0.005, 2.0));
    float g2 = exp(-pow((x - ${G[1]}) / 0.005, 2.0));
    float g3 = exp(-pow((x - ${G[2]}) / 0.005, 2.0));
    float g4 = exp(-pow((x - ${G[3]}) / 0.006, 2.0));

    // Decide: rejected points fall out of the stream and fade.
    float drop = rejected * clamp((x - ${G[1]}) / 0.07, 0.0, 1.0);
    y += drop * drop * 0.3;
    // Check: inspection jitter between Check and Sign off.
    float inspect = step(${G[2]}, x) * step(x, ${G[3]});
    y += inspect * sin(uTime * 38.0 + aSeed.z * 90.0) * 0.004;
    // The loop itself arcs above the band, back to the expert.
    if (lp >= 0.0) y = band - sin(lp * 3.14159) * 0.11;

    // Colour: grey raw data, white once drafted, a hint of the lane at Check, full lane
    // colour after Sign off. Findings glow amber on their way back; rejects dim to grey.
    vec3 lane = mix(aColA, aColB, smoothstep(0.7, 1.0, x)) * 1.25;
    // Raw data is a cool light grey (clearly visible on the black), drafted data is white.
    vec3 col = mix(vec3(0.74, 0.79, 0.88), vec3(0.97), smoothstep(${G[0]} - 0.004, ${G[0]} + 0.006, x));
    col = mix(col, mix(vec3(0.95), lane, 0.35), step(${G[2]}, x));
    col = mix(col, lane, smoothstep(${G[3]}, ${G[3]} + 0.02, x));
    col = mix(col, vec3(${FINDING}), lp >= 0.0 ? 1.0 : 0.0);
    col = mix(col, vec3(0.42), drop);
    col += vec3(1.0) * (g1 * 0.5 + g2 * 0.35 + g3 * 0.35 + g4 * 0.9);
    vColor = col;

    // Scroll reveal: points only exist up to the reveal front.
    float front = uReveal * 1.1;
    float alive = 1.0 - smoothstep(front - 0.06, front, x);
    float edge = smoothstep(0.0, 0.04, x) * (1.0 - smoothstep(0.93, 1.0, x));
    float focus = uFocus < 0.0 ? 1.0 : (abs(aLane - uFocus) < 0.5 || x < ${GATE_OUT.toFixed(4)} ? 1.0 : 0.22);
    // Draft: generated points appear at the gate; raw points are dimmer before it.
    float spawn = born > 0.5 ? smoothstep(${G[0]}, ${G[0]} + 0.012, x) : 1.0;
    vAlpha = alive * edge * focus * spawn * (1.0 - drop) * (0.75 + 0.25 * sin(uTime * 2.0 + aSeed.z * 30.0));

    // Stage space (0–1) to clip space; a little depth wobble for parallax.
    float z = (aSeed.w - 0.5) * 0.6;
    vec3 pos = vec3(x * 2.0 - 1.0, 1.0 - y * 2.0, z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos * vec3(uAspect, 1.0, 1.0), 1.0);
    // Small points, so each gate's effect reads as individual datapoints, not one blur.
    float size = (2.2 + aSeed.w * 2.6) * (x > ${GATE_IN.toFixed(4)} && x < ${GATE_OUT.toFixed(4)} ? 0.85 : (x < ${GATE_IN.toFixed(4)} ? 1.15 : 1.0));
    size *= 1.0 + g1 * 0.5 + g2 * 0.35 + g3 * 0.35 + g4 * 0.8 + (lp >= 0.0 ? 0.25 : 0.0);
    gl_PointSize = uPixel * size;
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    // Bright core with a soft glow.
    float a = ((1.0 - smoothstep(0.0, 0.5, d)) * 0.55 + (1.0 - smoothstep(0.0, 0.18, d)) * 0.6) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

export interface FlowScene {
  setReveal(p: number): void;
  focus(lane: Lane | null): void;
  dispose(): void;
}

export function mountFlowScene(
  canvas: HTMLCanvasElement,
  opts: {
    count: number;
    reduced: boolean;
    /** Phones: smaller points, lanes fanned wider. */ compact?: boolean;
  },
): FlowScene {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    premultipliedAlpha: false,
  });
  const dpr = Math.min(window.devicePixelRatio, 1.5); // 1.5 keeps the additive points crisp at a third less fill than 1.75
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  // Orthographic over the stage, with a gentle perspective tilt added by the
  // model matrix so the stream has depth when the pointer moves.
  const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 100);

  const n = opts.count;
  const seed = new Float32Array(n * 4);
  const lane = new Float32Array(n);
  const colA = new Float32Array(n * 3);
  const colB = new Float32Array(n * 3);
  const a = new THREE.Color();
  const b = new THREE.Color();
  for (let i = 0; i < n; i++) {
    seed[i * 4] = 0.06 + Math.random() * 0.88;
    seed[i * 4 + 1] = 0.6 + Math.random() * 0.9;
    seed[i * 4 + 2] = Math.random();
    seed[i * 4 + 3] = Math.random();
    const l = i % 3;
    lane[i] = l;
    a.set(LANES[l].a);
    b.set(LANES[l].b);
    colA.set([a.r, a.g, a.b], i * 3);
    colB.set([b.r, b.g, b.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  // Positions are computed in the shader; three still needs a position attribute.
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  geo.setAttribute('aLane', new THREE.BufferAttribute(lane, 1));
  geo.setAttribute('aColA', new THREE.BufferAttribute(colA, 3));
  geo.setAttribute('aColB', new THREE.BufferAttribute(colB, 3));

  const uniforms = {
    uTime: { value: 0 },
    uReveal: { value: opts.reduced ? 1 : 0 },
    uAspect: { value: 1 },
    // Desktop points 1.4x the base so the stream reads at full width; phones stay small to fit.
    uPixel: { value: dpr * (opts.compact ? 0.8 : 1.4) },
    uFocus: { value: -1 },
    // Phones fan the outer lanes wider (matching the lane art in Flow.astro), so the pills don't crowd.
    uLaneY: {
      value: new THREE.Vector3(
        LANES[0].y - (opts.compact ? 0.07 : 0),
        LANES[1].y,
        LANES[2].y + (opts.compact ? 0.07 : 0),
      ),
    },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  scene.add(points);

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    uniforms.uAspect.value = w / h;
    // Place the camera so the plane z = 0 fills the canvas exactly.
    camera.position.set(0, 0, 1 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  // Slower GPUs step the pixel ratio down rather than drop frames; point sizes follow it.
  const quality = adaptivePixelRatio(renderer, (ratio) => {
    uniforms.uPixel.value = ratio * (opts.compact ? 0.8 : 1.4);
    resize();
  });

  const pointer = { x: 0, tx: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  let elapsed = 0;
  let last = 0;
  let raf = 0;
  let running = false;
  function frame(now: number) {
    const dt = Math.min((now - (last || now)) / 1000, 0.1);
    elapsed += dt;
    last = now;
    uniforms.uTime.value = elapsed;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    points.rotation.y = pointer.x * 0.05;
    renderer.render(scene, camera);
    quality(dt);
    if (running) raf = requestAnimationFrame(frame);
  }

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
    setReveal(p) {
      uniforms.uReveal.value = p;
    },
    focus(l) {
      uniforms.uFocus.value = l ? LANES.findIndex((x) => x.id === l) : -1;
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      vis.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      geo.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
