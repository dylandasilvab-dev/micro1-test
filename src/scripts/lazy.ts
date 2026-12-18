/** True when the visitor asked the OS for less motion. */
export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Cheap WebGL capability probe, so 3D sections can fall back to static art. */
export function supportsWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Runs `load` the first time `el` comes near the viewport. Used to keep
 * Three.js out of the critical path: the chunk is only fetched on demand.
 * If loading fails (offline, or a chunk gone after a new deploy), the section
 * simply keeps its static markup, which is complete on its own.
 */
export function onNearViewport(
  el: Element,
  load: () => void | Promise<unknown>,
  rootMargin = '200px',
) {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        Promise.resolve()
          .then(load)
          .catch(() => {});
      }
    },
    { rootMargin },
  );
  io.observe(el);
}

/** Reads a CSS custom property (e.g. a colour token) from :root. */
export const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();
