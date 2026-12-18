import type { APIRoute } from 'astro';

// Built from `site` in astro.config.mjs, so the sitemap URL follows the deployed domain.
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('sitemap-index.xml', site);
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap.href}\n`);
};
