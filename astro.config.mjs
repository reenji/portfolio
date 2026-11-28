import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: process.env.PUBLIC_SITE_URL?.trim() || 'https://reenji.pages.dev',
  build: {
    format: 'directory',
    // The CSP allows no inline styles, so every stylesheet ships as a file, however small.
    inlineStylesheets: 'never',
  },
});
