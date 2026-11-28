import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: process.env.PUBLIC_SITE_URL?.trim() || 'https://reenji.pages.dev',
  build: {
    format: 'directory',
    // The CSP allows no inline styles, so every stylesheet ships as a file, however small.
    inlineStylesheets: 'never',
  },
  vite: {
    // Nor inline scripts: a bundle under Vite's 4 KB limit would be inlined into the page, where
    // the CSP blocks it. 0 ships every script as a file.
    build: { assetsInlineLimit: 0 },
  },
});
