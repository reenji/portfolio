// Locale routing shared by pages and browser scripts; keep this file free of copy imports
// so client bundles stay small. functions/_middleware.js mirrors the same prefixes.
export const locales = ['pt-BR', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'pt-BR';

// The default language lives at the site root; every other language gets a path prefix.
const prefixes: Record<Locale, string> = { 'pt-BR': '', en: '/en' };

export function isLocale(value: unknown): value is Locale {
  return locales.includes(value as Locale);
}

export function localePath(locale: Locale, path = '/'): string {
  return `${prefixes[locale]}${path.startsWith('/') ? path : `/${path}`}`;
}

// getStaticPaths for pages under src/pages/[...locale]/.
export function localeStaticPaths() {
  return locales.map((lang) => ({
    params: { locale: prefixes[lang].slice(1) || undefined },
    props: { lang },
  }));
}

// Language of the page the script runs on, as rendered by Base.astro.
export function pageLocale(): Locale {
  const lang = document.documentElement.lang;
  return isLocale(lang) ? lang : defaultLocale;
}
