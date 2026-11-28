// Portuguese pages live at the root and English ones under /en (see src/i18n/paths.ts).
const ENGLISH_PREFIX = '/en';
// Written by the language switcher (src/scripts/site.js) and by ?lang= links below.
const COOKIE = 'site-locale';
const COOKIE_MAX_AGE = 31536000;
// Crawlers and link previews get the page they asked for, so each language stays indexable.
const CRAWLER = /bot\b|crawl|spider|slurp|facebookexternalhit|whatsapp|embedly|preview/i;

function normalizeLanguage(value) {
  if (value === 'pt-BR' || value === 'pt') return 'pt-BR';
  if (value === 'en') return 'en';
  return undefined;
}

function readCookie(header, name) {
  for (const part of header?.split(';') ?? []) {
    const [key, ...value] = part.trim().split('=');
    if (key !== name) continue;
    try {
      return decodeURIComponent(value.join('='));
    } catch {
      return undefined;
    }
  }
  return undefined;
}

// The one of the site's two languages the browser prefers (Accept-Language), or undefined when it
// asks for neither.
function browserLanguage(header) {
  let best;
  for (const part of header?.split(',') ?? []) {
    const [tag, ...parameters] = part.trim().toLowerCase().split(';');
    const quality = Number(parameters.map((p) => p.trim()).find((p) => p.startsWith('q='))?.slice(2) ?? 1);
    const language = normalizeLanguage(tag.split('-')[0]);
    if (language && quality > 0 && (!best || quality > best.quality)) best = { language, quality };
  }
  return best?.language;
}

function isEnglishPath(pathname) {
  return pathname === ENGLISH_PREFIX || pathname.startsWith(`${ENGLISH_PREFIX}/`);
}

// The same route in the given language.
export function localizedPath(pathname, language) {
  const route = isEnglishPath(pathname) ? pathname.slice(ENGLISH_PREFIX.length) || '/' : pathname;
  return language === 'en' ? `${ENGLISH_PREFIX}${route}` : route;
}

function redirect(url, extraHeaders = {}) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: url.toString(),
      'Cache-Control': 'private, no-store',
      Vary: 'Cookie, Accept-Language',
      ...extraHeaders,
    },
  });
}

// Pages to run on are listed in public/_routes.json; static assets never reach this function.
export function languageRedirect(request, { country, savedLanguage } = {}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return;
  if (!request.headers.get('accept')?.toLowerCase().includes('text/html')) return;

  const url = new URL(request.url);

  // A ?lang= link chooses the language route, and the choice is kept.
  const requested = normalizeLanguage(url.searchParams.get('lang'));
  if (requested) {
    url.searchParams.delete('lang');
    url.pathname = localizedPath(url.pathname, requested);
    const secure = url.protocol === 'https:' ? '; Secure' : '';
    return redirect(url, {
      'Set-Cookie': `${COOKIE}=${encodeURIComponent(requested)}; Max-Age=${COOKIE_MAX_AGE}; Path=/; SameSite=Lax${secure}`,
    });
  }

  // An /en address is an explicit choice; only the unprefixed (Portuguese) routes adapt.
  if (isEnglishPath(url.pathname)) return;
  if (CRAWLER.test(request.headers.get('user-agent') || '')) return;

  // A saved choice first, then the browser's language, and only then the country.
  const language = normalizeLanguage(savedLanguage)
    ?? browserLanguage(request.headers.get('accept-language'))
    ?? (country?.toUpperCase() === 'BR' ? 'pt-BR' : 'en');
  if (language === 'pt-BR') return;
  url.pathname = localizedPath(url.pathname, 'en');
  return redirect(url);
}

export async function onRequest(context) {
  const { request } = context;
  try {
    const redirectResponse = languageRedirect(request, {
      country: request.cf?.country,
      savedLanguage: readCookie(request.headers.get('cookie'), COOKIE),
    });
    if (redirectResponse) return redirectResponse;
  } catch (error) {
    console.error(JSON.stringify({
      event: 'locale_routing_failed',
      cause: error instanceof Error ? error.name : 'UnknownError',
    }));
  }
  return context.next();
}
