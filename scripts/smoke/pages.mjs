import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { attribute, locales, notFound, origin, pages, root, site, text } from './helpers.mjs';

// Every page declares its language and carries its metadata: title, description, canonical,
// Open Graph, hreflang, the skip link and links to its other language. The 404 is not indexed.
export default function checkPages() {
  for (const entry of pages) {
    const { html, lang, path, route } = entry;
    assert.match(html, new RegExp(`<html lang="${lang}"`), `${path} declares its language`);
    assert.ok(html.match(/<title>([^<]+)<\/title>/)?.[1].trim(), `${path} has a title`);
    assert.ok(attribute(html, /<meta name="description"[^>]*>/, 'content'), `${path} has a description`);
    assert.equal(attribute(html, /<meta name="color-scheme"[^>]*>/, 'content'), 'dark light', `${path} announces both colour schemes, dark first`);
    assert.equal(attribute(html, /<meta property="og:locale"[^>]*>/, 'content'), entry.ogLocale, `${path} Open Graph locale matches the page`);

    const canonical = attribute(html, /<link\b[^>]*rel="canonical"[^>]*>/, 'href');
    assert.ok(canonical, `${path} has a canonical URL`);
    const url = new URL(canonical);
    assert.equal(url.origin, origin, 'All pages use one canonical origin');
    assert.equal(url.pathname + url.search + url.hash, path, `${path} canonical points to itself`);
    assert.equal(attribute(html, /<meta\b[^>]*property="og:url"[^>]*>/, 'content'), canonical, `${path} Open Graph URL matches the canonical`);
    const alternates = Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((match) => [match[1], match[2]]));
    assert.deepEqual(alternates, { 'pt-BR': `${origin}${route}`, en: `${origin}/en${route}`, 'x-default': `${origin}/en${route}` }, `${path} lists both languages with hreflang`);
    const image = attribute(html, /<meta property="og:image"[^>]*>/, 'content');
    assert.ok(image && existsSync(join(root, new URL(image).pathname.slice(1))), `${path} share image exists: ${image}`);

    assert.match(html, /<a class="skip-link" href="#conteudo">/, `${path} has a skip link`);
    assert.match(html, /\bid="conteudo"/, `${path} has the skip link target`);
    assert.match(html, /<button\b(?=[^>]*\bdata-menu-toggle\b)(?=[^>]*\baria-controls="menu")[^>]*>/, `${path} has the mobile menu button`);
    assert.match(html, /\bid="menu"/, `${path} has the menu the button controls`);
    assert.match(html, /\bid="contato"/, `${path} ends with the contact section`);
    for (const other of locales) {
      const link = html.match(new RegExp(`<a[^>]*href="${other.prefix}${route}"[^>]*data-lang="${other.lang}"[^>]*>`))?.[0];
      assert.ok(link, `${path} links to its ${other.lang} version`);
      assert.equal(link.includes('aria-current="true"'), other.lang === lang, `${path} marks only its own language as current`);
    }
  }

  assert.match(notFound, /<meta name="robots" content="noindex,nofollow"/, 'The not-found page is not indexed');
  assert.equal(attribute(notFound, /<link\b[^>]*rel="canonical"[^>]*>/, 'href'), null, 'The not-found page has no canonical URL');
  assert.ok(text(notFound).includes(site.locales['pt-BR'].notFound.title), 'The not-found page shows Portuguese copy without JavaScript');
  assert.equal(attribute(notFound, /<[^>]*\bdata-not-found\b[^>]*>/, 'data-title-en'), site.locales.en.notFound.title, 'The not-found page carries the English title');
}
