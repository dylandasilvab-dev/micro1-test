/**
 * Base motion for the whole page: viewport reveals, typed mono logs, number
 * count-ups and the product tab scroll-spy. Plain DOM + IntersectionObserver,
 * so it costs a few kB and never blocks first paint. Scroll-scrubbed scenes
 * (flow, products, footer) load GSAP separately when they come near the
 * viewport; smooth scrolling (Lenis) loads once the page is idle.
 */
import { prefersReducedMotion } from './lazy';

const reduced = prefersReducedMotion();

/** Adds .is-in to [data-reveal] elements as they enter, then fires `reveal`. */
function reveals() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        e.target.dispatchEvent(new CustomEvent('reveal'));
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));
  // Keyboard users: whatever takes focus is revealed at once, not when it scrolls far enough in.
  document.addEventListener('focusin', (e) => {
    const host = (e.target as Element).closest<HTMLElement>('[data-reveal]:not(.is-in)');
    if (!host) return;
    host.classList.add('is-in');
    host.dispatchEvent(new CustomEvent('reveal'));
    io.unobserve(host);
  });
}

/** Types a <pre data-typelog> out like a terminal tailing a log. */
function typeLogs() {
  document.querySelectorAll<HTMLElement>('[data-typelog]').forEach((pre, n) => {
    pre.classList.add('is-typing');
    // Hidden logs (narrow screens) are left as they are: no per-frame text updates for nothing.
    if (reduced || !pre.offsetParent) return;
    const full = pre.textContent ?? '';
    const cps = 42; // characters per second
    const start = performance.now() + 250 + n * 200;
    pre.textContent = '';
    const tick = (now: number) => {
      const count = Math.floor((Math.max(0, now - start) / 1000) * cps);
      pre.textContent = full.slice(0, count);
      if (count < full.length) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/** Counts [data-count] numbers up from zero when their parent reveals. */
function countUps() {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const decimals = (el.dataset.count?.split('.')[1] ?? '').length;
    const suffix = el.dataset.suffix ?? '';
    const host = el.closest<HTMLElement>('[data-reveal]');
    if (reduced || !host) return;
    el.textContent = `${(0).toFixed(decimals)}${suffix}`;
    host.addEventListener(
      'reveal',
      () => {
        const t0 = performance.now() + 200;
        const dur = 1300;
        const tick = (now: number) => {
          const p = Math.min(Math.max((now - t0) / dur, 0), 1);
          const e = 1 - Math.pow(1 - p, 4);
          el.textContent = `${(target * e).toFixed(decimals)}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { once: true },
    );
  });
}

/**
 * Product tabs: the active tab follows the card in view, and its ring fills
 * as you read through that card.
 */
function productTabs() {
  const tabs = [...document.querySelectorAll<HTMLAnchorElement>('[data-product-tab]')];
  const cards = tabs
    .map((t) => document.getElementById(`product-${t.dataset.productTab}`))
    .filter((c): c is HTMLElement => !!c);
  if (!tabs.length || cards.length !== tabs.length) return;

  let active = 0;
  const setActive = (i: number) => {
    if (i === active) return;
    tabs[active].classList.remove('is-active');
    tabs[active].removeAttribute('aria-current');
    active = i;
    tabs[i].classList.add('is-active');
    tabs[i].setAttribute('aria-current', 'true');
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    const mid = window.innerHeight * 0.5;
    let idx = 0;
    cards.forEach((c, i) => {
      if (c.getBoundingClientRect().top < mid) idx = i;
    });
    setActive(idx);
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

reveals();
typeLogs();
countUps();
productTabs();

// The product dashboards are small and below the fold: wire them once the page is idle.
const dashes = () =>
  Promise.all([import('./dashboards'), import('./dash-demo')])
    .then(([d, demo]) => {
      d.initDashboards();
      demo.initDashDemos();
    })
    // Without the script the dashboards still show their finished state.
    .catch(() => {});
const idle = (fn: () => void, timeout: number) =>
  'requestIdleCallback' in window ? requestIdleCallback(fn, { timeout }) : setTimeout(fn, 600);
idle(dashes, 2000);

// Smooth wheel and trackpad scrolling on mouse-driven screens; touch stays native.
if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  idle(
    () => import('./smooth-scroll').then((m) => m.initSmoothScroll()).catch(() => {}), // native scrolling stays
    1500,
  );
}
