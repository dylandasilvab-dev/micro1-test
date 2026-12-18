/**
 * Subtle smooth scrolling (Lenis) for mouse wheels and trackpads.
 *
 * Lenis is driven from GSAP's ticker and reports every scroll to ScrollTrigger,
 * so the scrubbed scenes (flow build, product panels) read the smoothed
 * position in the same frame they draw: no jitter between page and panels.
 * Touch devices keep native scrolling, and it is never loaded with reduced
 * motion (see motion.ts). Same-page links glide too; Lenis honours
 * scroll-margin-top and scroll-padding-top, so they land where native jumps did.
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initSmoothScroll() {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 0.95 });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Anchor links glide, then the URL updates as a native jump would. The skip link
  // stays native so focus moves with it; the contact links open the dialog instead.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || link.matches('.skip-link, [data-contact-open]')) return;
    const id = decodeURIComponent(link.hash.slice(1));
    const easing = (t: number) => 1 - Math.pow(1 - t, 4);
    // "#top" is the document's top (as in a native jump); the URL is left clean.
    if (id === 'top') {
      e.preventDefault();
      lenis.scrollTo(0, { duration: 1.8, easing });
      history.pushState(null, '', location.pathname + location.search);
      return;
    }
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { duration: 1.4, easing });
    history.pushState(null, '', `#${id}`);
  });

  // Hold the page still while the contact dialog is open (it scrolls natively: data-lenis-prevent).
  const dialog = document.querySelector<HTMLDialogElement>('dialog[data-contact]');
  if (dialog) {
    new MutationObserver(() => (dialog.open ? lenis.stop() : lenis.start())).observe(dialog, {
      attributes: true,
      attributeFilter: ['open'],
    });
  }
}
