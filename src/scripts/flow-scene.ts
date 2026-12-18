/**
 * Flow 3D: datapoints streaming through micro1's four gates.
 *
 * Why it exists: the section says every datapoint passes four gates before it
 * ships. Here you watch it happen. Loose white points converge from the left,
 * squeeze through Draft → Decide → Check → Sign off, pick up their product's
 * colour at the Check gate and fan out into the Realm, Cortex and Robotics
 * lanes. Hovering a product pill brings its lane forward.
 *
 * Every point's position is computed in the vertex shader from its seed, the
 * clock and the scroll progress, so the CPU does no per-particle work.
 */
import * as THREE from 'three';

export type Lane = 'realm' | 'cortex' | 'robotics';

const LANES: { id: Lane; y: number; a: string; b: string }[] = [
  { id: 'realm', y: 0.2, a: '#38c6f4', b: '#3341f5' },
  { id: 'cortex', y: 0.49, a: '#9b7bff', b: '#f25fb8' },
  { id: 'robotics', y: 0.8, a: '#ffc53d', b: '#f06a2a' },
];

/** Stage x positions (0–1) of the gate band, from the Figma frame. */
const GATE_IN = 0.4306;
const GATE_OUT = 0.5972;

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
    // Where along the path (0 = left edge, 1 = end of the lane) this point is.
    float t = fract(aSeed.z + uTime * aSeed.y * 0.035);
    // Denser toward the gates and lanes, where the story is.
    float x = pow(t, 0.8);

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

    // Colour: white data until the Check gate, then the lane's hue.
    float tint = smoothstep(0.53, 0.6, x);
    vColor = mix(vec3(0.95), mix(aColA, aColB, smoothstep(0.7, 1.0, x)) * 1.25, tint);

    // Scroll reveal: points only exist up to the reveal front.
    float front = uReveal * 1.1;
    float alive = 1.0 - smoothstep(front - 0.06, front, x);
    float edge = smoothstep(0.0, 0.04, x) * (1.0 - smoothstep(0.93, 1.0, x));
    float focus = uFocus < 0.0 ? 1.0 : (abs(aLane - uFocus) < 0.5 || x < ${GATE_OUT.toFixed(4)} ? 1.0 : 0.22);
    vAlpha = alive * edge * focus * (0.75 + 0.25 * sin(uTime * 2.0 + aSeed.z * 30.0));

    // Stage space (0–1) to clip space; a little depth wobble for parallax.
    float z = (aSeed.w - 0.5) * 0.6;
    vec3 pos = vec3(x * 2.0 - 1.0, 1.0 - y * 2.0, z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos * vec3(uAspect, 1.0, 1.0), 1.0);
    gl_PointSize = uPixel * (3.5 + aSeed.w * 4.5) * (x > ${GATE_IN.toFixed(4)} && x < ${GATE_OUT.toFixed(4)} ? 0.85 : 1.0);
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

export function mountFlowScene(canvas: HTMLCanvasElement, opts: { count: number; reduced: boolean }): FlowScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: false });
  const dpr = Math.min(window.devicePixelRatio, 1.75);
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
    uPixel: { value: dpr },
    uFocus: { value: -1 },
    uLaneY: { value: new THREE.Vector3(LANES[0].y, LANES[1].y, LANES[2].y) },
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
    elapsed += Math.min((now - (last || now)) / 1000, 0.1);
    last = now;
    uniforms.uTime.value = elapsed;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    points.rotation.y = pointer.x * 0.05;
    renderer.render(scene, camera);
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
