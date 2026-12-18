/**
 * Products: full-screen stacking panels (desktop only).
 *
 * Why it exists: the dashboards are the product, and in a card they were too small
 * to read. As each panel reaches the top it grows from card size to full screen
 * (the dashboard grows a little more on top of that), holds while you use it, then
 * recedes and dims as the next panel slides over it.
 *
 * The layout itself is CSS (sticky panels); this only scrubs the transforms. One
 * timeline per panel, so the grow and the recede never fight over the same values.
 * Triggers are the zero-height anchors before each panel: a stuck panel's own
 * position can't be measured.
 */
const QUERY =
  '(min-width: 64rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)';

export async function initProductStack(root: HTMLElement) {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);
  gsap.registerPlugin(ScrollTrigger);

  const anchors = gsap.utils.toArray<HTMLElement>('[data-pcard-anchor]', root);
  const cards = gsap.utils.toArray<HTMLElement>('.pcard', root);
  const container = root.querySelector<HTMLElement>('.container');
  if (!container || anchors.length !== cards.length) return;

  // At rest a panel is the size of the old card: the container's content width.
  const restScale = () => {
    const cs = getComputedStyle(container);
    const content =
      container.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return Math.min(1, content / document.documentElement.clientWidth);
  };

  const mm = gsap.matchMedia();
  mm.add(QUERY, () => {
    cards.forEach((card, i) => {
      const frame = card.querySelector<HTMLElement>('[data-pcard-frame]');
      const visual = card.querySelector<HTMLElement>('[data-pcard-visual]');
      const shade = card.querySelector<HTMLElement>('[data-pcard-shade]');
      const next = anchors[i + 1];
      if (!frame || !visual || !shade) return;

      // Timeline units are viewport heights of scroll: grow over 0.8, hold 0.3 (the CSS
      // gap between panels), recede over 1 while the next panel rises.
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: anchors[i],
          start: 'top 80%',
          endTrigger: next ?? anchors[i],
          end: 'top top',
          // Light catch-up only: Lenis already smooths the scroll on desktop, and a
          // longer scrub on top of it makes the panels trail the page.
          scrub: 0.2,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(
        frame,
        { scale: () => restScale(), borderRadius: 28 },
        { scale: 1, borderRadius: 0, duration: 0.8 },
      ).fromTo(visual, { scale: 0.9 }, { scale: 1, duration: 0.8 }, 0);
      if (next) {
        tl.to({}, { duration: 0.3 })
          .to(frame, { scale: 0.92, borderRadius: 28, duration: 1 })
          .to(shade, { opacity: 0.5, duration: 1 }, '<');
      }
    });
    return () => {
      gsap.set(
        cards.flatMap((c) => [
          ...c.querySelectorAll('[data-pcard-frame], [data-pcard-visual], [data-pcard-shade]'),
        ]),
        {
          clearProps: 'all',
        },
      );
    };
  });
}
