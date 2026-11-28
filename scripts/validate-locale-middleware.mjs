import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localizedPath, onRequest } from '../functions/_middleware.js';

const routes = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8'));
const passedThrough = new Response('static page');
const googlebot = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const browser = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const SITE = 'https://reenji.pages.dev';

function request(url = `${SITE}/`, { method = 'GET', accept = 'text/html', country, cookie, acceptLanguage, userAgent = browser } = {}) {
  const headers = { accept, 'user-agent': userAgent };
  if (cookie) headers.cookie = cookie;
  if (acceptLanguage) headers['accept-language'] = acceptLanguage;
  const result = new Request(url, { method, headers });
  // Cloudflare attaches geo data as request.cf; Node's Request has no such field.
  Object.defineProperty(result, 'cf', { value: country ? { country } : {} });
  return result;
}

function run(options = {}, url) {
  return onRequest({ request: request(url, options), next: async () => passedThrough });
}

function redirectedTo(response) {
  assert.equal(response?.status, 302, 'HTML request redirects to its language route');
  const location = new URL(response.headers.get('location'));
  return `${location.pathname}${location.search}`;
}

assert.deepEqual(routes.include, ['/', '/projetos', '/projetos/*', '/en', '/en/*'], 'The home, the project pages and the English routes run the locale function');
assert.deepEqual(routes.exclude, [], 'No public page is excluded from locale routing');

assert.equal(localizedPath('/projetos/jarvis/', 'en'), '/en/projetos/jarvis/');
assert.equal(localizedPath('/en/projetos/jarvis/', 'pt-BR'), '/projetos/jarvis/');
assert.equal(localizedPath('/en', 'pt-BR'), '/', 'The bare English prefix maps to the Portuguese home');
assert.equal(localizedPath('/', 'pt-BR'), '/');

// Portuguese routes adapt to the visitor.
assert.equal(await run({ country: 'BR' }), passedThrough, 'Brazil gets the Portuguese root');
const abroad = await run({ country: 'US' }, `${SITE}/?campaign=spring`);
assert.equal(redirectedTo(abroad), '/en/?campaign=spring', 'Visitors outside Brazil go to English and keep the query');
assert.equal(abroad.headers.get('cache-control'), 'private, no-store');
assert.equal(abroad.headers.get('vary'), 'Cookie, Accept-Language');

// The browser's language comes before the country; the country decides only when the browser
// prefers neither Portuguese nor English.
assert.equal(redirectedTo(await run({ country: 'BR', acceptLanguage: 'en-US,en;q=0.9' })), '/en/', 'An English browser in Brazil gets English');
assert.equal(await run({ country: 'PT', acceptLanguage: 'pt-PT,pt;q=0.9,en;q=0.8' }), passedThrough, 'A Portuguese browser abroad gets Portuguese');
assert.equal(redirectedTo(await run({ country: 'BR', acceptLanguage: 'fr-FR,en;q=0.8,pt;q=0.5' })), '/en/', 'The preferred one of the two languages wins');
assert.equal(redirectedTo(await run({ country: 'ES', acceptLanguage: 'es-ES,es;q=0.9' })), '/en/', 'With neither language, outside Brazil gets English');
assert.equal(await run({ country: 'BR', acceptLanguage: 'es-ES' }), passedThrough, 'With neither language, Brazil gets Portuguese');
assert.equal(await run({ country: 'US', acceptLanguage: 'en-US', cookie: 'site-locale=pt-BR' }), passedThrough, 'A saved choice wins over the browser language');
assert.equal(redirectedTo(await run({ country: 'JP' }, `${SITE}/projetos/jarvis`)), '/en/projetos/jarvis', 'Routes without a trailing slash are localized too');
assert.equal(redirectedTo(await run()), '/en/', 'Unknown country falls back to English');
assert.equal(await run({ country: 'US', cookie: 'theme=dark; site-locale=pt-BR' }), passedThrough, 'A saved Portuguese choice wins abroad');
assert.equal(redirectedTo(await run({ country: 'BR', cookie: 'site-locale=en' }, `${SITE}/projetos/rokid-xr/`)), '/en/projetos/rokid-xr/', 'A saved English choice wins in Brazil');
assert.equal(await run({ country: 'US', cookie: 'site-locale=pt' }), passedThrough, 'The short pt preference maps to PT-BR');
assert.equal(await run({ country: 'BR', cookie: 'site-locale=%E0' }), passedThrough, 'A malformed cookie falls back to the country');
assert.equal(await run({ country: 'US', userAgent: googlebot }), passedThrough, 'Crawlers index the Portuguese root');

// English routes are explicit and never move.
assert.equal(await run({ country: 'BR' }, `${SITE}/en/`), passedThrough, 'English routes are kept in Brazil');
assert.equal(await run({ country: 'BR', cookie: 'site-locale=pt-BR' }, `${SITE}/en/projetos/jarvis/`), passedThrough, 'English routes are kept despite a saved choice');

// ?lang= links pick the language route and remember the choice.
const queryPortuguese = await run({ country: 'US' }, `${SITE}/projetos/jarvis/?lang=pt-BR&ref=cv`);
assert.equal(redirectedTo(queryPortuguese), '/projetos/jarvis/?ref=cv');
assert.match(queryPortuguese.headers.get('set-cookie'), /^site-locale=pt-BR; Max-Age=31536000; Path=\/; SameSite=Lax; Secure$/);
const queryEnglish = await run({ country: 'BR' }, `${SITE}/?lang=en`);
assert.equal(redirectedTo(queryEnglish), '/en/');
assert.match(queryEnglish.headers.get('set-cookie'), /^site-locale=en;/);
assert.equal(redirectedTo(await run({ country: 'BR' }, `${SITE}/en/projetos/jarvis/?lang=pt`)), '/projetos/jarvis/', 'The short pt query maps to the Portuguese route');
assert.equal(await run({ country: 'BR' }, `${SITE}/?lang=fr`), passedThrough, 'An unsupported query value is ignored, like no query');

// Requests that are not page views are untouched.
assert.equal(await run({ country: 'US', method: 'POST' }), passedThrough, 'Non-page methods are untouched');
assert.equal(await run({ country: 'US', accept: 'application/javascript' }, `${SITE}/_astro/site.js`), passedThrough, 'Non-HTML assets are untouched');

const brokenRequest = new Request(`${SITE}/`, { headers: { accept: 'text/html' } });
Object.defineProperty(brokenRequest, 'cf', { get() { throw new Error('test-only routing failure'); } });
const loggedErrors = [];
const originalConsoleError = console.error;
console.error = (message) => loggedErrors.push(message);
try {
  assert.equal(
    await onRequest({ request: brokenRequest, next: async () => passedThrough }),
    passedThrough,
    'A routing failure still serves the requested static page',
  );
} finally {
  console.error = originalConsoleError;
}
assert.equal(loggedErrors.length, 1, 'Unexpected routing failures are logged once');
assert.deepEqual(JSON.parse(loggedErrors[0]), {
  event: 'locale_routing_failed',
  cause: 'Error',
}, 'Routing logs contain a stable event and error class without request data');

console.log('Cloudflare Pages locale middleware checks passed for language routes, country defaults, saved choices, crawlers, ?lang= links and non-page requests.');
