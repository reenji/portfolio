import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const nginx = readFileSync(new URL('../docker/nginx.conf', import.meta.url), 'utf8');
const pages = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
const requiredHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'sha256-qOhFsq0QMV2REqNwk5hGH5bZE9SkX6gt6yeyKdYPv+U='; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'",
};

for (const [name, value] of Object.entries(requiredHeaders)) {
  assert.ok(nginx.includes(`add_header ${name} "${value}" always;`), `Nginx keeps ${name}`);
  assert.ok(pages.includes(`${name}: ${value}`), `Cloudflare Pages keeps ${name}`);
}

// Hashed bundles can be cached for good; anything else must revalidate.
assert.match(pages, /^\/_astro\/\*\n  Cache-Control: public, max-age=31536000, immutable$/m, 'Cloudflare Pages caches hashed bundles for a year');
assert.match(nginx, /location \/_astro\/ \{\n\s+expires 1y;/, 'Nginx caches hashed bundles for a year');
assert.doesNotMatch(nginx, /location \/_astro\/ \{[^}]*add_header/, 'Nginx bundle location keeps the server-level security headers');

console.log('Security headers and asset caching are configured for both Nginx and Cloudflare Pages.');
