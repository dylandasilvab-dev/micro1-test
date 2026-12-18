/**
 * Guided tour over a product dashboard (markup: components/dash/DashTour.astro).
 *
 * Why it exists: the dashboards are dense, and a visitor landing on one does not
 * know what to look at. Three short steps point at the features that explain the
 * product, then hand over: any click inside the dashboard ends the tour, so it
 * never blocks someone who wants to play with it.
 *
 * Plays once, the first time a dashboard is almost fully in view; "Take the tour"
 * beside each card's CTA plays it again. With reduced motion it only starts from
 * that button, and the steps wait for "Next" instead of advancing on a timer.
 */
import { prefersReducedMotion } from './lazy';

const STEP_MS = 3600;

interface Tour {
  start(): void;
  stop(): void;
}

function mountTour(dash: HTMLElement): Tour | null {
  const ui = dash.querySelector<HTMLElement>('[data-tour-ui]');
  const ring = ui?.querySelector<HTMLElement>('[data-tour-ring]');
  const tip = ui?.querySelector<HTMLElement>('[data-tour-tip]');
  const next = ui?.querySelector<HTMLButtonElement>('[data-tour-next]');
  const skip = ui?.querySelector<HTMLButtonElement>('[data-tour-skip]');
  const timer = ui?.querySelector<HTMLElement>('[data-tour-timer]');
  if (!ui || !ring || !tip || !next || !skip || !timer) return null;
  const steps = [...ui.querySelectorAll<HTMLElement>('[data-tour-step]')];
  const auto = !prefersReducedMotion();

  let index = -1;
  let running = false;

  // Positions in the dashboard's own (unscaled) pixels: the panel around it may be scaled.
  const place = () => {
    const step = steps[index];
    const target = step && dash.querySelector<HTMLElement>(`[data-tour="${step.dataset.tourStep}"]`);
    if (!target) return;
    const d = dash.getBoundingClientRect();
    const k = d.width / dash.offsetWidth || 1;
    const r = target.getBoundingClientRect();
    const x = (r.left - d.left) / k;
    const y = (r.top - d.top) / k;
    const w = r.width / k;
    const h = r.height / k;
    ring.style.setProperty('--x', `${x}px`);
    ring.style.setProperty('--y', `${y}px`);
    ring.style.setProperty('--w', `${w}px`);
    ring.style.setProperty('--h', `${h}px`);

    // Tip below the target if it fits inside the dashboard, otherwise above it; kept
    // inside the dashboard and the visible part of the screen.
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const gap = 18;
    const ty = y + h + gap + th <= dash.offsetHeight ? y + h + gap : Math.max(0, y - gap - th);
    const visibleRight = (Math.min(d.right, document.documentElement.clientWidth - 12) - d.left) / k;
    const tx = Math.max(0, Math.min(x, visibleRight - tw));
    tip.style.setProperty('--tx', `${tx}px`);
    tip.style.setProperty('--ty', `${ty}px`);
  };

  const show = (i: number) => {
    index = i;
    steps.forEach((s, n) => (s.hidden = n !== i));
    const last = i === steps.length - 1;
    next.textContent = (last ? next.dataset.done : next.dataset.next) ?? '';
    place();
    timer.classList.remove('is-running');
    if (auto) {
      // Restart the countdown bar, then advance when it ends (paused while the tip is hovered).
      void timer.offsetWidth;
      timer.style.setProperty('--dur', `${STEP_MS}ms`);
      timer.classList.add('is-running');
    }
  };

  const advance = () => (index < steps.length - 1 ? show(index + 1) : stop());

  function start() {
    if (running) stop();
    running = true;
    ui.hidden = false;
    show(0);
    dash.classList.add('is-touring');
    window.addEventListener('resize', place);
  }

  function stop() {
    if (!running) return;
    running = false;
    timer.classList.remove('is-running');
    ui.hidden = true;
    dash.classList.remove('is-touring');
    window.removeEventListener('resize', place);
  }

  timer.addEventListener('animationend', () => running && advance());
  next.addEventListener('click', advance);
  skip.addEventListener('click', stop);
  // Any interaction with the dashboard itself (not the tip) hands control to the visitor.
  dash.addEventListener('pointerdown', (e) => {
    if (running && !tip.contains(e.target as Node)) stop();
  });
  dash.addEventListener('keydown', (e) => {
    if (running && e.key === 'Escape') stop();
  });

  return { start, stop };
}

export function initDashTours() {
  const tours = new Map<Element, Tour>();
  document.querySelectorAll<HTMLElement>('[data-dash]').forEach((dash) => {
    const tour = mountTour(dash);
    if (tour) tours.set(dash, tour);
  });
  if (!tours.size) return;

  // "Take the tour" beside each card's CTA: brings the dashboard into view and plays it.
  document.querySelectorAll<HTMLButtonElement>('[data-tour-open]').forEach((btn) => {
    const dash = document.querySelector<HTMLElement>(`[data-dash="${btn.dataset.tourOpen}"]`);
    const tour = dash && tours.get(dash);
    if (!dash || !tour) return;
    btn.addEventListener('click', () => {
      dash.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      window.setTimeout(() => tour.start(), 350);
    });
  });

  // With reduced motion it never starts by itself.
  if (prefersReducedMotion()) return;

  // First time a dashboard is almost entirely in view (a full-screen panel on desktop),
  // after its own intro has had a moment to play. On smaller screens the dashboard runs
  // off the right edge, so half in view is as good as it gets.
  const threshold = window.matchMedia('(min-width: 64rem)').matches ? 0.85 : 0.5;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const tour = tours.get(e.target);
        window.setTimeout(() => tour?.start(), 900);
      }
    },
    { threshold },
  );
  tours.forEach((_, dash) => io.observe(dash));
}
