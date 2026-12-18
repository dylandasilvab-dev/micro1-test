// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // Used for canonical and Open Graph URLs. Swap for the production domain.
  site: process.env.URL ?? 'https://micro1-homepage-concept.netlify.app',
  // One page, ~16 kB of CSS: inlining it saves the render-blocking stylesheet request,
  // so the first paint doesn't wait on a second round trip.
  build: { inlineStylesheets: 'always' },
  // sitemap-index.xml for crawlers (the 404 page is left out automatically).
  integrations: [
    sitemap({ namespaces: { news: false, video: false, image: false, xhtml: false } }),
  ],
});
