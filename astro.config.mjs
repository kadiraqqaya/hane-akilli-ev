import { defineConfig } from 'astro/config';

// GitHub Pages alt klasörde yayınlar; başka bir hostta SITE_BASE=/ yeterli.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://kadiraqqaya.github.io',
  base: process.env.SITE_BASE ?? '/hane-akilli-ev',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
