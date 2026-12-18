# micro1 homepage: Astro build

A conversion-focused, animated homepage for micro1, built in Astro from the micro1 Figma designs. It is also a working sample of how micro1's Webflow site could move to an Astro codebase that the team owns and edits.

> **Status:** scaffold. Structure, content model, SEO and deploy config are in place. Visual design, motion and 3D land once the final design is signed off.

## Run it

| Command           | Action                                     |
| ----------------- | ------------------------------------------ |
| `npm install`     | Install dependencies                       |
| `npm run dev`     | Start the dev server at `localhost:4321`   |
| `npm run check`   | Type-check `.astro` and `.ts` files        |
| `npm run build`   | Build the static site to `./dist/`         |
| `npm run preview` | Serve the production build locally         |

Requires Node 22. Deploys on Netlify from `netlify.toml`, with no extra settings.

## How it's organised

```
src/
  content/home.ts        All page copy, typed. Edit text here, never in markup.
  layouts/Base.astro     <head>: SEO, Open Graph, canonical, fonts.
  components/Nav.astro
  components/sections/   One component per homepage section, in page order.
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
