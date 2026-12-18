# CLAUDE.md

micro1 homepage, built in Astro (test project). Brief, deadline and section order: see the project instructions. Repo layout and principles: see README.md.

## Rules
- Check the Astro Docs MCP (`search_astro_docs`) before using an Astro API. This is Astro 7.
- All copy lives in `src/content/home.ts`. Never hard-code page text in components.
- Use the tokens in `src/styles/global.css`. No raw colours or font sizes in components.
- 3D (Three.js) and motion (GSAP): dynamic import when near the viewport (`onNearViewport`), pause off-screen, cap DPR at 1.75, dispose on teardown, and provide a static fallback for no WebGL and for `prefers-reduced-motion`.
- Before calling work done: `npm run check` and `npm run build` pass, and layouts hold at 375px, 768px and 1440px.
