# micro1 homepage: Astro build

A conversion-focused, animated homepage for micro1, built in Astro from the micro1 Figma designs. It is also a working sample of how micro1's Webflow site could move to an Astro codebase that the team owns and edits.

> **Live:** https://micro1-homepage-concept.netlify.app
>
> **Lighthouse** (production build, served compressed): mobile 95–96 performance, 100 accessibility, 100 best practices, 100 SEO; desktop 100 across the board. CLS 0. First paint on throttled mobile is about 1.2 s: the page's CSS (about 16 kB) is inlined, so nothing blocks rendering.

## What the motion and 3D are for

Each moving part explains something; none of it is decoration.

| Where | What happens | Why |
| --- | --- | --- |
| Intro | On the first visit of a browser session, the micro1 wordmark scans in from the left, sharpening out of a blur, and its closing dot lands on a spring in the light band's spectrum. Then the cover rises away into the hero, whose own intro has been playing underneath the whole time. About a second, inline SVG and CSS only (no script, no image), and it never takes clicks. Repeat visits in the same session and reduced motion skip it. | A brand beat that costs nothing: the hero still paints first, so load speed (LCP) is unchanged. |
| Hero | Headline words rise out of a soft blur and the mono side logs type out like a live log (pure CSS, so it starts with first paint). Behind the buttons, a live spectral light band (one raw WebGL shader, no image): tall, slow-moving colour on either side that narrows into one thin, continuous white line between the buttons. The hue runs blue on the left through lavender and rose to amber on the right, so no single colour dominates. | Sets the tone in the first second and pulls the eye to the calls to action, without holding up the page. |
| Hero 3D (Three.js) | A voxel range builds itself from loose cubes streaming in from the left. Its three main peaks are the three products, each capped in its colour (Realm blue, Cortex violet, Robotics orange), with a labelled pill tracked to each summit. Hovering a pill (or focusing it by keyboard) lifts its peak and shows a one-line hint; the peak rises and settles back on a critically damped spring, so it eases in and out, settles in about 0.7 s and reverses mid-way without a jolt (each product peak has its own swell in the shader), and the pill links to that product. Hover is hit-tested against the pills every frame rather than taken from enter/leave events, which go stale when a pill scrolls away from under a still cursor. Cubes also lift gently under the cursor, and a spectral glint sweeps the range. Scroll on and it comes apart, summit first, scattering across the whole screen (the canvas covers the hero; `setViewOffset` keeps the range framed on its stage) as the page hands over to the flow. | Raw data becoming structured training data, shaped into three products, is micro1's pitch in one picture, and the pills make the 3D a way in to the product section rather than decoration. On phones and tablets the first paint is a poster render of the same scene with the same pills, which keeps mobile fast; the live scene loads on the first scroll or touch, already built and at a lower pixel ratio, and takes over in place, so the range comes apart on scroll there too. A visitor who never scrolls never downloads it. |
| Flow (GSAP + Three.js) | Scroll builds the diagram behind a feathered, blurred leading edge: strands, the four gates, the lanes, then the product pills. A point stream converges through the four gates and each gate does its job: Draft spawns new points, Decide rejects some (they fall away), Check jitters them and loops findings back to the expert in amber, Sign off flashes and colours them by product. They fan into Realm, Cortex and Robotics. Hover a pill to bring its lane forward. Once built, random strands on the left fire a faint laser pulse (blue, purple or orange) that runs into the Draft gate, and the gate glows in the laser's colour as it lands. On phones the diagram is shown at 1.5× the screen width, framed on the gates and the product pills, with the gate names set vertically and each lane drawn with a third of its strands, so the dashes stay distinct and the whole route reads. Riso texture from the design over the black, kept faint so the section reads dark. | Shows "every datapoint passes four gates" instead of saying it, and routes visitors to the product they care about. |
| Products | On desktop each product is a full-screen sticky panel: it grows from card size to full bleed as it reaches the top, holds while you use it, then recedes as the next one slides over. The dashboards are sized to the screen's height. Sticky tabs follow the panel in view. Each product has a live HTML/CSS dashboard that plays its story once: Realm grades an agent run line by line and flips to Succeeded; Cortex drops judge scores off the diagonal to show agreement; Robotics plays a clip while the 2D box and the LiDAR cuboid track the grasp. They are interactive: replay, switch criteria, toggle forms, switch the date range, play/step frames, toggle overlays, change the 3D view. Within about a second of each dashboard first coming into full view, a cursor clicks through those controls on its own (it presses the real buttons, so there is no second copy of the UI logic). On phones it is a fingertip that taps only the controls on screen. It waits while the dashboard is covered, and any real click or key hands control back. | Visitors see what each product does in a few seconds, and can poke at it, instead of reading a screenshot. |
| Research | Benchmark bars grow to their score and the numbers count up. | Makes the comparison the first thing you read. |
| Footer | Inside the outline wordmark's letters, a spectral gradient follows the mouse (inline SVG, nothing drawn on top). Every link draws a hairline underline on hover. | A last moment of delight next to the final call to action. |
| Everywhere | Every main button (nav, hero, products, research, footer, form) shares one hover: it grows a little on a soft spring with a blooming shadow, and the button beside it steps aside (button motion after octolane.com, our own CSS). The secondary "Join as an expert" is frosted glass; arrows are SVG line icons that lean the way they point. Headings balance their lines and all other text uses `text-wrap: pretty`, so no line is left holding a single word. Sections rise into view out of a blur, staggered (motion language after octolane.com). Wheel and trackpad scrolling is smoothed with Lenis, driven from GSAP's ticker so the scrubbed scenes read the same scroll position in the same frame. Touch keeps native scrolling. | One consistent, calm motion system, with scroll scenes that track the page without jitter. |

Every scene lazy-loads near the viewport, pauses off-screen, caps the pixel ratio (1.5 for the WebGL scenes), lowers it on its own in 0.25 steps (down to 1) if frames average slower than 45 fps, so a slower GPU trades a little sharpness for a steady frame rate instead of lagging, disposes on teardown and falls back to static art without WebGL or with `prefers-reduced-motion`. On touch screens the light band draws at 30 fps (it moves slowly, so it looks the same at half the GPU cost). The 3D work runs on the GPU: assembly, cursor lift and the point stream are computed in shaders, so the CPU does almost nothing per frame.

Scroll performance: the only `backdrop-filter`s are on two small pieces of glass, the sticky product tabs and the hero's product pills; nothing large that moves while you scroll uses one. The product panels scale as they stack, and a dozen blurred glass cards inside them made each frame expensive on laptop GPUs, so the cards use a denser glass instead. The progressive blur behind each panel's copy is a pre-blurred copy of its background (about 8 KB of AVIF, made at build time) faded in with a gradient mask, so it costs nothing per frame and keeps the background's full colour. It is a desktop detail: tablets and phones show the background sharp. The backgrounds are encoded at quality 75 rather than Astro's default 50, which was smoothing away the textile grain the design depends on; they load lazily, so the first paint doesn't pay for them. The flow's reveal masks and blurs come off once the diagram is built, and the laser glow is a wide faint stroke, not a filter.

## Conversion

- One primary action everywhere: **Talk to our team** opens an in-page form (Netlify Forms, honeypot spam filter) from the nav, hero and footer, so a lead never leaves the page.
- The second audience, experts, gets **Join as an expert** in the hero, footer and nav.
- Social proof (Microsoft, Amazon, 1X, Anthropic, Box) sits directly under the hero CTAs.
- Each product card has its own CTA; the flow pills jump to the product.

## Run it

| Command           | Action                                     |
| ----------------- | ------------------------------------------ |
| `npm install`     | Install dependencies                       |
| `npm run dev`     | Start the dev server at `localhost:4321`   |
| `npm run check`   | Type-check `.astro` and `.ts` files        |
| `npm run format`  | Format everything with Prettier (`format:check` to verify) |
| `npm run build`   | Build the static site to `./dist/`         |
| `npm run preview` | Serve the production build locally         |

Requires Node 22. Deploys on Netlify from `netlify.toml`, with no extra settings. The build also emits `404.html`, `robots.txt` and `sitemap-index.xml`, all from the `site` URL in `astro.config.mjs`, so they follow the domain when it moves to micro1.ai.

Before shipping, the QA pass is: `npm run format:check`, `npm run check`, `npm run build`, Lighthouse (mobile and desktop), and a look at 375, 768 and 1440 px.

## How it's organised

```
src/
  content/home.ts        All page copy, typed. Edit text here, never in markup.
  layouts/Base.astro     <head>: SEO, Open Graph, canonical, fonts.
  components/Nav.astro
  components/sections/   One component per homepage section, in page order.
  components/dash/       Live product dashboards (Realm, Cortex, Robotics), HTML/CSS.
  components/ContactDialog.astro  "Talk to our team" form (Netlify Forms).
  scripts/motion.ts      Viewport reveals, typed logs, count-ups, product tab scroll-spy.
  scripts/hero-scene.ts  Hero voxel mountain (Three.js).
  scripts/hero-beam.ts   Hero light band (raw WebGL fragment shader).
  scripts/dashboards.ts  Dashboard stories and controls.
  scripts/dash-demo.ts   Auto demo: a cursor clicks through each dashboard's controls.
  scripts/smooth-scroll.ts  Lenis smooth scrolling, synced with GSAP ScrollTrigger.
  scripts/product-stack.ts  Full-screen stacking product panels (GSAP ScrollTrigger).
  scripts/flow-scene.ts  Flow datapoint stream (Three.js).
  scripts/lazy.ts        Helpers: lazy-load on viewport, WebGL probe, reduced motion.
  styles/global.css      Design tokens (colour, type, spacing) and base styles.
netlify.toml             Build, Node version, cache and security headers.
```

Principles:

- **Content is data.** Every string on the page comes from `src/content/home.ts`, behind TypeScript interfaces. A copy change can't break layout, and the shape is ready to move into a CMS.
- **Tokens, not magic numbers.** Colours, type scale and spacing are CSS custom properties. The 3D scenes read the same tokens at runtime, so a rebrand is a one-file change.
- **Zero JS by default.** Astro ships HTML and CSS. Motion and 3D load as separate chunks only when their section nears the viewport, pause off-screen, and fall back to static art when WebGL is unavailable or the visitor prefers reduced motion.
- **Performance is a feature.** Hashed assets are cached for a year. Images go through Astro's image pipeline (AVIF/WebP, explicit dimensions). Target: Lighthouse mobile 90+ for performance and 100 for accessibility, best practices and SEO.

## Moving micro1.ai from Webflow to Astro

How I'd run the full migration, so the marketing team keeps its speed and engineering gets a codebase it controls.

### 1. Audit and freeze (week 1)
- Export the Webflow site map, CMS collections and fields, redirects, forms, custom code embeds and third-party scripts.
- Pull baseline numbers: Lighthouse, Core Web Vitals from the field, top landing pages, conversion paths and organic traffic. These are the bar the new site must beat.
- Inventory the Webflow components and interactions, then map each to an Astro component or a GSAP timeline.

### 2. Foundations (weeks 1–2)
- Turn Webflow variables and classes into design tokens (CSS custom properties), so designers and developers share one vocabulary.
- Build a component library that mirrors the Webflow symbols, documented with a live preview page per component.
- Choose where content lives:
  - **Astro content collections (Markdown/MDX in git)** for pages engineering owns. Free, versioned, reviewed in PRs.
  - **A headless CMS** (Sanity, Storyblok or Payload, loaded through Astro's content layer) where marketing must publish without a developer. Collections keep the same TypeScript schemas, so pages don't care where content comes from.

### 3. Migrate in slices, not a big bang
- Move high-traffic, high-value pages first (homepage, product pages, the expert funnel), then the long tail.
- Script the CMS export: Webflow CMS API to JSON to content collections or CMS imports, with schema validation on every field.
- Keep every URL. Generate redirects for anything that moves (Netlify `_redirects`) and diff old and new sitemaps in CI.
- Rebuild forms on the existing backends (HubSpot or similar) and keep analytics events identical, so funnels stay comparable.

### 4. Guardrails
- Each PR gets a Netlify deploy preview. CI runs `astro check`, the build, Lighthouse CI with budgets, and link checking.
- Visual regression tests on key pages, so restyles don't break layouts.
- Interactions and 3D follow one pattern: lazy-loaded, paused off-screen, reduced-motion aware.

### 5. Cutover
- Run both sites in parallel and compare analytics and Search Console for a week.
- Flip DNS during low traffic, then watch 404s, Core Web Vitals and conversion rates.
- Shut Webflow down only after a full reporting cycle with no regressions.

The result: pages that load faster than Webflow's runtime allows, interactions that are versioned and reviewable, and content editing that stays easy for marketing.
