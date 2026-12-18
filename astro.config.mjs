// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Used for canonical and Open Graph URLs. Swap for the production domain.
  site: process.env.URL ?? 'https://micro1-homepage-concept.netlify.app',
});
