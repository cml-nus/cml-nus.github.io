import { defineConfig } from 'astro/config';

// SITE_URL and BASE_PATH are filled in by the deploy workflow from the repository's
// GitHub Pages settings, so the same code works on any address or custom domain.
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  // Keep line breaks in the HTML: compressing it glues words to the links that follow them.
  compressHTML: false,
});
