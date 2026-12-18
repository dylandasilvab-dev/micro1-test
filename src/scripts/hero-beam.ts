/**
 * Hero light band: the spectral beam behind the calls to action.
 *
 * Why it exists: it is the brand's spectrum as live light rather than a flat
 * image. It is a fine thread behind the buttons that opens wide and tall to the
 * edges, and its arms swing slowly up and down like a ribbon in a current. A
 * soft fibrous structure drifts through it, and a quiet white core splits into
 * two braiding filaments. It pulls the eye to the calls to action. The cursor
 * nudges the highlight.
 *
 * Cost: one full-screen triangle and one fragment shader on raw WebGL (no
 * three.js), drawn at reduced resolution because the band is soft by nature.
 * It pauses off-screen; with reduced motion it draws a single still frame.
 */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uAspect;
uniform float uPointer;
uniform float uOpen;
uniform float uFade;
uniform vec3 uSky;
uniform vec3 uLavender;
uniform vec3 uPeach;
uniform vec3 uBlue;
uniform vec3 uRose;
uniform vec3 uAmber;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}

// Spectrum across the band: blue -> sky -> lavender -> rose -> amber -> peach, with the
// cool and warm halves given equal room.
vec3 palette(float k) {
  if (k < 0.16) return mix(uBlue, uSky, k / 0.16);
  if (k < 0.36) return mix(uSky, uLavender, (k - 0.16) / 0.2);
  if (k < 0.58) return mix(uLavender, uRose, (k - 0.36) / 0.22);
  if (k < 0.8) return mix(uRose, uAmber, (k - 0.58) / 0.22);
  return mix(uAmber, uPeach, (k - 0.8) / 0.2);
}

void main() {
  // Slow, like a long exposure: every motion below runs at a fraction of the clock.
  float t = uTime * 0.32;
  // x: -1 (left) .. 1 (right); y: -1 .. 1 with the buttons on y = 0.
  float x = vUv.x * 2.0 - 1.0;
  float y = (vUv.y * 2.0 - 1.0);
  float ax = abs(x);
  // A smooth stand-in for sign(x): no seam where the two arms meet behind the buttons.
  float sx = x / (ax + 0.12);
  // 0 behind the buttons, 1 at the edges: the band is pinned in the middle and free at the ends.
  float env = smoothstep(0.0, 1.0, ax);

  // Centre line: the arms swing up and down like a ribbon in a slow current.
  float wave = 0.62 * sin(x * 2.0 - t * 0.85)
             + 0.3 * sin(x * 3.9 + t * 0.63 + 1.3)
             + 0.42 * sin(t * 0.42 + sx * 1.7);
  float c = -0.03 * x + (0.008 + 0.21 * env) * wave * 0.85;

  // Thin behind the buttons, opening toward the edges (between the round-2 0.48 and round-3 0.78 spread).
  float w = mix(0.028, 0.6, pow(env, 1.3)) * (1.0 + 0.18 * sin(x * 2.6 - t * 0.7) + 0.08 * sin(t * 0.5));
  float dy = (y - c) / w;

  // Fibrous streaks running along the beam, drifting slowly outward.
  float drift = t * 0.06 * sx;
  float fib = fbm(vec2(x * 2.2 - drift, dy * 5.5 + t * 0.05));

  // Soft body and a brighter inner sheet.
  float body = exp(-dy * dy * 1.5);
  float inner = exp(-dy * dy * 7.0);

  // The white line: two filaments that braid as they travel and merge into one fine,
  // quiet thread behind the buttons.
  float ph = x * 3.4 - t * 1.05;
  float o1 = w * 0.3 * sin(ph) + 0.02 * env * sin(x * 9.0 + t * 1.6);
  float o2 = -w * 0.3 * sin(ph + 0.9) + 0.016 * env * sin(x * 11.0 - t * 1.3);
  float th = (0.0022 + 0.02 * env) * (0.55 + 0.9 * noise(vec2(x * 2.6 - t * 0.55, t * 0.2)));
  float pulse = 0.6 + 0.4 * sin(x * 6.0 - t * 2.1);
  float core1 = exp(-pow((y - c - o1) / th, 2.0)) * pulse;
  float core2 = exp(-pow((y - c - o2) / (th * 0.7), 2.0)) * smoothstep(0.08, 0.45, ax) * (1.4 - pulse);
  float core = max(core1, core2 * 0.85) * mix(0.45, 0.8, env);

  // Hue runs left to right across the band (cool on the left, warm on the right) and
  // varies through its thickness; it drifts with time and leans with the cursor.
  float k = clamp(0.5 + x * 0.46 + dy * 0.17 + (fib - 0.5) * 0.4 + 0.07 * sin(t * 0.21 + x * 1.3) + uPointer * 0.08, 0.0, 1.0);
  vec3 col = palette(k);

  // A highlight that travels along the beam (and leans towards the cursor).
  float sweepX = sin(t * 0.23) * 0.75 + uPointer * 0.25;
  float sweep = exp(-pow((x - sweepX) * 2.2, 2.0));

  float a = body * (0.5 + 0.6 * fib) * 0.92;
  a = min(1.0, a * 0.95 + inner * 0.28 + sweep * inner * 0.25);
  // Whiter toward the core, saturated toward the edges of the band.
  col = mix(col, vec3(1.0), inner * 0.18 + core * 0.85);
  a = max(a, core * (0.55 + 0.3 * sweep));

  // No grain or streak texture: drawn below full resolution, it read as pixelation.
  a *= 0.94;

  // Fade out at the far edges and open from the centre on load.
  a = clamp(a, 0.0, 1.0) * smoothstep(1.0, 0.6, abs(y)) * smoothstep(uOpen * 1.15, uOpen * 1.15 - 0.35, ax);
  gl_FragColor = vec4(col * a, a) * uFade;
}`;

export interface HeroBeam {
  dispose(): void;
}

function hex(v: string, fallback: string): [number, number, number] {
  const m = (v || fallback).trim().replace('#', '');
  const n = parseInt(m.length === 3 ? m.replace(/./g, '$&$&') : m, 16);
  // sRGB in, sRGB out: the canvas is composited as-is.
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * `startAt` is when the band's intro begins, in ms since the page started loading
 * (`performance.now()` time). It lets the band open as the first-visit intro cover
 * lifts instead of underneath it. If the shader arrives later, it opens on arrival.
 */
export function mountHeroBeam(
  canvas: HTMLCanvasElement,
  opts: { still: boolean; startAt?: number },
): HeroBeam | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uTime = u('uTime');
  const uAspect = u('uAspect');
  const uPointer = u('uPointer');
  const uOpen = u('uOpen');
  const uFade = u('uFade');
  const css = getComputedStyle(document.documentElement);
  gl.uniform3fv(u('uSky'), hex(css.getPropertyValue('--c-sky'), '#7bb6e5'));
  gl.uniform3fv(u('uLavender'), hex(css.getPropertyValue('--c-lavender'), '#bcb0df'));
  gl.uniform3fv(u('uPeach'), hex(css.getPropertyValue('--c-peach'), '#e9ba97'));
  gl.uniform3fv(u('uBlue'), hex(css.getPropertyValue('--c-beam-blue'), '#3f9cf0'));
  gl.uniform3fv(u('uRose'), hex(css.getPropertyValue('--c-beam-rose'), '#ee93c4'));
  gl.uniform3fv(u('uAmber'), hex(css.getPropertyValue('--c-beam-amber'), '#f4a865'));

  // The band is soft (no fine texture), so it renders below full resolution and the
  // browser's smooth upscale keeps it clean.
  const scale = window.matchMedia('(min-width: 64rem)').matches ? 0.75 : 0.5;
  function resize() {
    const w = Math.max(1, Math.round(canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl!.viewport(0, 0, w, h);
      gl!.uniform1f(uAspect, w / h);
    }
  }
  const ro = new ResizeObserver(() => {
    resize();
    if (opts.still) draw(9, 1);
  });
  ro.observe(canvas);
  resize();

  let pointer = 0;
  let pointerTarget = 0;
  const onPointer = (e: PointerEvent) => {
    pointerTarget = (e.clientX / window.innerWidth - 0.5) * 2;
  };

  function draw(time: number, open: number, fade = 1) {
    gl!.uniform1f(uTime, time);
    gl!.uniform1f(uPointer, pointer);
    gl!.uniform1f(uOpen, open);
    gl!.uniform1f(uFade, fade);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  if (opts.still) {
    draw(9, 1);
    return {
      dispose() {
        ro.disconnect();
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      },
    };
  }

  window.addEventListener('pointermove', onPointer, { passive: true });
  let elapsed = 0;
  let last = 0;
  let raf = 0;
  let running = false;
  const start = Math.max(performance.now(), opts.startAt ?? 0);

  // Touch screens draw the band at 30 fps: it moves slowly, so it looks the same and
  // costs the phone's GPU (and battery) half as much.
  const minGap = window.matchMedia('(pointer: coarse)').matches ? 1000 / 30 - 2 : 0;
  let drawn = 0;
  function frame(now: number) {
    elapsed += Math.min((now - (last || now)) / 1000, 0.1);
    last = now;
    pointer += (pointerTarget - pointer) * 0.04;
    if (now - drawn >= minGap) {
      drawn = now;
      // The band's only intro: it opens out from the centre over 1.6s while it fades
      // up over 1.2s, both eased out. Until `start` it draws nothing.
      const k = Math.min(1, Math.max(0, (now - start) / 1600));
      const f = Math.min(1, Math.max(0, (now - start) / 1200));
      draw(elapsed + 4, 1 - Math.pow(1 - k, 3), 1 - Math.pow(1 - f, 3));
    }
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
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      vis.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    },
  };
}
