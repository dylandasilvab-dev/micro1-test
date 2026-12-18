import type { WebGLRenderer } from 'three';

/**
 * Adaptive quality for the WebGL scenes. Feed it each frame's delta (seconds): if the
 * frames of the last ~1.5 s averaged slower than 45 fps, it lowers the renderer's pixel
 * ratio one step (never below 1, never back up) and calls `apply` to resize. A slower GPU
 * trades a little sharpness for a steady frame rate instead of lagging; a fast one never
 * notices. Gaps over 100 ms (tab hidden, paused off-screen) are ignored.
 */
export function adaptivePixelRatio(renderer: WebGLRenderer, apply: (ratio: number) => void) {
  const WARMUP = 45; // frames skipped first: shader warm-up, other work at load
  const WINDOW = 90;
  const BUDGET = 1 / 45;
  let seen = 0;
  let sum = 0;
  let n = 0;
  return (dt: number) => {
    if (dt <= 0 || dt >= 0.1 || ++seen <= WARMUP) return;
    sum += dt;
    if (++n < WINDOW) return;
    const avg = sum / n;
    sum = 0;
    n = 0;
    const ratio = renderer.getPixelRatio();
    if (avg > BUDGET && ratio > 1) {
      renderer.setPixelRatio(Math.max(1, ratio - 0.25));
      apply(renderer.getPixelRatio());
    }
  };
}
