/**
 * Auto demo for the product dashboards. The first time a dashboard is properly
 * in view, a cursor clicks through its real controls, so the interactions show
 * without anyone having to find them. It presses the same buttons a visitor
 * would (`el.click()`), so there is no second copy of the UI logic.
 *
 * It waits while the dashboard is off screen or covered by the next product
 * panel, and stops for good the moment the visitor clicks, presses a mouse
 * button or types inside it. Skipped entirely with reduced motion.
 *
 * On touch screens the cursor is a fingertip (a soft dot that ripples on each
 * tap), and since the dashboard runs off the right edge there, it only taps
 * controls that are on screen.
 */
import { prefersReducedMotion } from './lazy';

type Pick = string | ((root: HTMLElement) => HTMLElement | null);
interface Step {
  /** click presses the control; hover parks on it and shows its hover state. */
  act: 'click' | 'hover';
  target: Pick;
  /** How long to watch the result before the next move, in ms. */
  dwell: number;
}
interface Script {
  /** Wait after the dashboard is in view, so its own intro story plays first. */
  delay: number;
  steps: Step[];
}

/** The Cortex point nearest the middle of the plot, among forms switched on. */
const middlePoint = (root: HTMLElement) => {
  const plot = root.querySelector<HTMLElement>('[data-cortex-plot]');
  if (!plot) return null;
  const pts = [...plot.querySelectorAll<HTMLElement>('.cortex__pt:not(.is-off)')];
  const score = (p: HTMLElement) =>
    Math.abs(Number(p.dataset.x) - 0.62) + Math.abs(Number(p.dataset.y) - 0.6);
  return pts.sort((a, b) => score(a) - score(b))[0] ?? null;
};

const scripts: Record<string, Script> = {
  // Switch criterion, read a failed check, switch back, replay the graded run.
  realm: {
    delay: 1400,
    steps: [
      { act: 'click', target: '[data-realm-crit]:first-of-type .realm__crit-head', dwell: 1500 },
      { act: 'hover', target: '.realm__crit.is-open [data-realm-row]:nth-of-type(3)', dwell: 1500 },
      { act: 'click', target: '[data-realm-crit]:last-of-type .realm__crit-head', dwell: 1200 },
      { act: 'click', target: '[data-realm-replay]', dwell: 2600 },
    ],
  },
  // Hide a form, read one point's two scores, bring the form back, widen the range.
  cortex: {
    delay: 500,
    steps: [
      { act: 'click', target: '[data-cortex-form="1"]', dwell: 1200 },
      { act: 'hover', target: middlePoint, dwell: 1700 },
      { act: 'click', target: '[data-cortex-form="1"]', dwell: 1000 },
      { act: 'click', target: '[data-cortex-range]', dwell: 2000 },
    ],
  },
  // Project the LiDAR onto the camera, look from above and the side, scrub, reset.
  robotics: {
    delay: 800,
    steps: [
      { act: 'click', target: '[data-robo-toggle="2"]', dwell: 1300 },
      { act: 'click', target: '[data-robo-view="0"]', dwell: 1400 },
      { act: 'click', target: '[data-robo-view="2"]', dwell: 1400 },
      { act: 'click', target: '[data-robo-step="-1"]', dwell: 500 },
      { act: 'click', target: '[data-robo-step="-1"]', dwell: 900 },
      { act: 'click', target: '[data-robo-reset]', dwell: 1600 },
    ],
  },
};

const MOVE_MS = 950;
const CURSOR = `<svg viewBox="-1.5 -1.5 16 21" aria-hidden="true"><path d="M0 0v15.2l3.9-3.6 2.7 6.2 2.6-1.1-2.6-6h5.4z"/></svg><i class="dash-cursor__ring"></i>`;

function demo(dash: HTMLElement, script: Script) {
  let stopped = false;
  let timer = 0;
  let hot: HTMLElement | null = null;
  const cursor = document.createElement('span');
  const touch = matchMedia('(pointer: coarse)').matches;
  cursor.className = touch ? 'dash-cursor dash-cursor--touch' : 'dash-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = CURSOR;

  const sleep = (ms: number) =>
    new Promise<void>((resolve) => {
      timer = window.setTimeout(resolve, ms);
    });

  /** Mostly on screen and not covered by the next stacked product panel. */
  const inView = () => {
    const r = dash.getBoundingClientRect();
    if (!r.width) return false;
    const visH = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    const visW = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
    // On phones the dashboard is wider than the screen: what counts is the part that fits.
    if (visH < Math.min(r.height, innerHeight) * 0.8 || visW < Math.min(r.width, innerWidth) * 0.8)
      return false;
    const cx = (Math.max(r.left, 0) + Math.min(r.right, innerWidth)) / 2;
    const hit = document.elementFromPoint(cx, r.top + r.height / 2);
    return !!hit && dash.contains(hit);
  };
  /** The control is on screen (phones: the dashboard's right side runs off the edge). */
  const reachable = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    return r.width > 0 && x > 12 && x < innerWidth - 12;
  };
  const whenInView = async () => {
    while (!stopped && !inView()) await sleep(300);
  };

  /** Moves the cursor tip to a point on `el`, in the dashboard's own unscaled pixels. */
  const moveTo = (el: HTMLElement) => {
    const d = dash.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const k = d.width / dash.offsetWidth || 1;
    const x = (r.left + r.width * 0.5 - d.left) / k;
    const y = (r.top + r.height * 0.55 - d.top) / k;
    cursor.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };

  const unhover = () => {
    if (!hot) return;
    hot.classList.remove('is-hot');
    hot.dispatchEvent(new PointerEvent('pointerout', { bubbles: true }));
    hot = null;
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    unhover();
    cursor.classList.remove('is-on');
    setTimeout(() => cursor.remove(), 500);
    off();
  };

  // The visitor takes over: any real press or key inside the dashboard ends the demo.
  const onPress = (e: Event) => {
    if (e.isTrusted && (!(e instanceof PointerEvent) || e.pointerType === 'mouse')) stop();
  };
  const events = ['pointerdown', 'click', 'keydown'] as const;
  events.forEach((t) => dash.addEventListener(t, onPress, true));
  const off = () => events.forEach((t) => dash.removeEventListener(t, onPress, true));

  async function run() {
    await whenInView();
    await sleep(script.delay);
    await whenInView();
    if (stopped) return;

    // Enter from the lower right, already moving.
    dash.append(cursor);
    const w = dash.offsetWidth;
    const h = dash.offsetHeight;
    cursor.style.transition = 'none';
    const d0 = dash.getBoundingClientRect();
    const k0 = d0.width / w || 1;
    // Desktop: in from the lower right. Touch: from below the middle of what's on screen.
    const startX = touch ? (Math.min(d0.right, innerWidth) - d0.left) / k0 / 2 : w * 0.94;
    cursor.style.transform = `translate3d(${startX.toFixed(1)}px, ${(h * 1.04).toFixed(1)}px, 0)`;
    void cursor.offsetWidth;
    cursor.style.transition = '';
    cursor.classList.add('is-on');

    for (const step of script.steps) {
      await whenInView();
      if (stopped) return;
      const el =
        typeof step.target === 'string'
          ? dash.querySelector<HTMLElement>(step.target)
          : step.target(dash);
      if (!el || !reachable(el)) continue;
      moveTo(el);
      await sleep(MOVE_MS + 120);
      if (stopped) return;
      if (step.act === 'click') {
        cursor.classList.remove('is-press');
        void cursor.offsetWidth;
        cursor.classList.add('is-press');
        await sleep(110);
        if (stopped) return;
        el.click();
      } else {
        hot = el;
        el.classList.add('is-hot');
        el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
      }
      await sleep(step.dwell);
      unhover();
    }
    if (!stopped) {
      dash.dataset.demo = 'done';
      stop();
    }
  }
  run();
}

/** Arms the demo on every dashboard; each one plays once, when first seen. */
export function initDashDemos() {
  if (prefersReducedMotion()) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const el = e.target as HTMLElement;
        const script = scripts[el.dataset.dash ?? ''];
        if (script) demo(el, script);
      }
    },
    { threshold: 0.3 },
  );
  document.querySelectorAll<HTMLElement>('[data-dash]').forEach((el) => io.observe(el));
}
