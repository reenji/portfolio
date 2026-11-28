import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Checks the built site in dist/: both languages, metadata, links, copy and project parity,
// the iris, the CSP and the fonts. Run `npm run build` first.
const root = resolve('dist');
assert.ok(existsSync(join(root, 'index.html')), 'Run npm run build before test:smoke');
const read = (path) => readFileSync(path, 'utf8');
const site = JSON.parse(read(resolve('src', 'site.json')));

// --- Copy and projects --------------------------------------------------------------------------

function keyPaths(value, prefix = '') {
  if (Array.isArray(value)) return value.flatMap((item, index) => keyPaths(item, `${prefix}[${index}]`));
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => keyPaths(item, prefix ? `${prefix}.${key}` : key));
  }
  return [prefix];
}
assert.deepEqual(keyPaths(site.locales['pt-BR']).sort(), keyPaths(site.locales.en).sort(), 'Portuguese and English copy have the same keys and list entries');

const locales = [
  { lang: 'pt-BR', prefix: '', folder: 'pt-br', ogLocale: 'pt_BR' },
  { lang: 'en', prefix: '/en', folder: 'en', ogLocale: 'en_US' },
];
const projectFiles = (folder) => readdirSync(resolve('src', 'content', 'projects', folder)).filter((file) => file.endsWith('.md')).sort();
const slugs = projectFiles('pt-br').map((file) => file.slice(0, -3));
assert.ok(slugs.length > 0, 'There is at least one project');
assert.deepEqual(projectFiles('en'), projectFiles('pt-br'), 'Every project exists in both languages');

// The front matter fields the pages depend on, read without a YAML parser.
function frontMatter(folder, slug) {
  const head = read(resolve('src', 'content', 'projects', folder, `${slug}.md`)).match(/^---\n([\s\S]*?)\n---/)[1];
  const field = (name) => head.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^"(.*)"$/, '$1');
  return { title: field('title'), summary: field('summary'), cover: field('cover'), coverAlt: field('coverAlt'), hasHistory: /^history:\s*\n\s+-/m.test(head) };
}

// --- Generated pages ----------------------------------------------------------------------------

function decodeHtml(value) {
  const entities = { amp: '&', quot: '"', lt: '<', gt: '>', apos: "'", '#39': "'", '#x27': "'" };
  return value.replace(/&(amp|quot|lt|gt|apos|#39|#x27);/g, (_, entity) => entities[entity]);
}
function attribute(html, tagPattern, name) {
  const value = html.match(tagPattern)?.[0]?.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
  return value === undefined ? null : decodeHtml(value);
}
const text = (html) => decodeHtml(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

const routes = ['/', ...slugs.map((slug) => `/projetos/${slug}/`)];
const pages = locales.flatMap((locale) => routes.map((route) => {
  const path = `${locale.prefix}${route}`;
  const file = join(root, path.slice(1), 'index.html');
  assert.ok(existsSync(file), `Build output includes ${path}`);
  return { ...locale, route, path, html: read(file) };
}));
const page = (lang, route) => pages.find((entry) => entry.lang === lang && entry.route === route);
const notFound = read(join(root, '404.html'));
const allHtml = [...pages.map(({ path, html }) => [path, html]), ['/404.html', notFound]];

let origin = null;
for (const entry of pages) {
  const { html, lang, path, route } = entry;
  assert.match(html, new RegExp(`<html lang="${lang}"`), `${path} declares its language`);
  assert.ok(html.match(/<title>([^<]+)<\/title>/)?.[1].trim(), `${path} has a title`);
  assert.ok(attribute(html, /<meta name="description"[^>]*>/, 'content'), `${path} has a description`);
  assert.equal(attribute(html, /<meta property="og:locale"[^>]*>/, 'content'), entry.ogLocale, `${path} Open Graph locale matches the page`);

  const canonical = attribute(html, /<link\b[^>]*rel="canonical"[^>]*>/, 'href');
  assert.ok(canonical, `${path} has a canonical URL`);
  const url = new URL(canonical);
  origin ??= url.origin;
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

// --- Home ---------------------------------------------------------------------------------------

for (const { lang, prefix, folder } of locales) {
  const home = page(lang, '/').html;
  const ui = site.locales[lang];
  const homeText = text(home);
  for (const id of ['trabalhos', 'sobre', 'contato']) assert.match(home, new RegExp(`\\bid="${id}"`), `${lang} home has #${id}`);
  for (const copy of [site.person.name, ui.hero.role, ui.hero.intro, ui.about.text, ui.works.title, ui.skills.title]) {
    assert.ok(homeText.includes(copy), `${lang} home shows: ${copy}`);
  }

  const svg = home.match(/<svg\b[^>]*\bdata-iris\b[^>]*>/)?.[0];
  assert.ok(svg, `${lang} home draws the iris`);
  const commits = Number(attribute(svg, /<svg\b[^>]*>/, 'data-commits'));
  const changes = Number(attribute(svg, /<svg\b[^>]*>/, 'data-changes'));
  assert.ok(commits > 0 && changes >= commits, `${lang} iris has commits (${commits}) and changes (${changes})`);
  assert.equal(Number(home.match(/\bdata-count="(\d+)"[^>]*>(\d+)</)?.[2]), commits, `${lang} caption counts the commits the iris draws`);
  const strokes = [...home.matchAll(/<path data-tone="\d+" d="([^"]+)"/g)].reduce((total, [, d]) => total + (d.match(/M/g) || []).length, 0);
  assert.equal(strokes, changes, `${lang} iris draws one stroke per changed file`);

  for (const slug of slugs) {
    const project = frontMatter(folder, slug);
    assert.ok(homeText.includes(project.title) && homeText.includes(project.summary), `${lang} home lists ${slug} with its summary`);
    assert.ok(home.includes(`href="${prefix}/projetos/${slug}/"`), `${lang} home links to the ${slug} page`);
  }
}

// --- Project pages ------------------------------------------------------------------------------

for (const { lang, folder } of locales) {
  for (const slug of slugs) {
    const project = frontMatter(folder, slug);
    const article = page(lang, `/projetos/${slug}/`).html.match(/<article\b[\s\S]*?<\/article>/)?.[0];
    assert.ok(article, `${lang} ${slug} page has its article`);
    assert.ok(text(article).includes(project.title) && text(article).includes(project.summary), `${lang} ${slug} page shows its title and summary`);
    if (project.cover) {
      const image = article.match(new RegExp(`<img\\b[^>]*src="${project.cover}"[^>]*>`))?.[0];
      assert.ok(image, `${lang} ${slug} page shows its cover`);
      assert.equal(attribute(image, /<img\b[^>]*>/, 'alt'), project.coverAlt, `${lang} ${slug} cover has its description`);
      assert.ok(existsSync(join(root, project.cover.slice(1))), `${slug} cover file exists`);
    } else {
      assert.doesNotMatch(article, /<img\b/, `${lang} ${slug} has no cover, so the page has no image`);
    }
    assert.equal(/\bid="historico"/.test(article), project.hasHistory, `${lang} ${slug} shows a history only when it has entries`);
  }
}

// --- Links, contact, inline code ----------------------------------------------------------------

const ids = (html) => new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
let anchors = 0;
for (const entry of pages) {
  for (const match of entry.html.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/g)) {
    const href = decodeHtml(match[1]);
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    const [pathname, fragment] = href.split('#');
    if (!pathname) {
      assert.ok(ids(entry.html).has(fragment), `${entry.path} anchor target exists: ${href}`);
      anchors += 1;
      continue;
    }
    const target = pathname.endsWith('/') ? join(root, pathname.slice(1), 'index.html') : join(root, pathname.slice(1));
    assert.ok(target.startsWith(root) && existsSync(target), `${entry.path} links to an existing page: ${href}`);
    if (fragment) assert.ok(ids(read(target)).has(fragment), `${entry.path} links to an existing section: ${href}`);
    if (pathname.endsWith('/') && !/\bdata-lang="/.test(match[0])) {
      assert.equal(pathname.startsWith('/en/'), entry.lang === 'en', `${entry.path} links stay in its language: ${href}`);
    }
  }
}
assert.ok(anchors > 0, 'At least one in-page anchor was checked');

const headers = read(join(root, '_headers'));
const csp = headers.match(/Content-Security-Policy: (.+)/)?.[1] || '';
assert.doesNotMatch(csp, /'unsafe-inline'/, 'The CSP allows no inline code');
const bootstraps = new Set();
for (const [path, html] of allHtml) {
  assert.doesNotMatch(html, /\shref=""/, `${path} has no empty link`);
  assert.doesNotMatch(html, /<style\b|\sstyle="/, `${path} has no inline styles`);
  if (!site.person.email) assert.doesNotMatch(html, /mailto:/, `${path} shows no email link while none is set`);
  if (!site.person.linkedin) assert.doesNotMatch(html, /linkedin\.com/, `${path} shows no LinkedIn link while none is set`);
  assert.match(html, /<script type="module" src="\/_astro\/[^"]+\.js"><\/script>/, `${path} loads the bundled script`);
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  assert.equal(inline.length, 1, `${path} has exactly one inline script`);
  const hash = `'sha256-${createHash('sha256').update(inline[0]).digest('base64')}'`;
  assert.ok(csp.includes(hash), `${path} inline script is allowed by its hash in the CSP: ${hash}`);
  bootstraps.add(inline[0]);
}
assert.equal(bootstraps.size, 1, 'Every page runs the same bootstrap script');

// --- Fonts --------------------------------------------------------------------------------------

const stylesheets = [...new Set(allHtml.flatMap(([, html]) => [...html.matchAll(/<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)">/g)].map((match) => match[1])))];
assert.ok(stylesheets.length > 0, 'Pages link bundled stylesheets');
const css = stylesheets.map((href) => read(join(root, href.slice(1)))).join('\n');
// What CSS loads: url() targets other than data: URIs (whose SVG may name its xmlns), and @import.
const loaded = [...css.matchAll(/url\(\s*["']?(?!data:)([^"')]+)/g)].map((match) => match[1]);
assert.deepEqual(loaded.filter((url) => /^(https?:)?\/\//.test(url)), [], 'Stylesheets load nothing from other sites');
assert.doesNotMatch(css, /@import/, 'Stylesheets import nothing');
const fonts = [...css.matchAll(/url\(["']?(\/fonts\/[^"')]+)["']?\)/g)].map((match) => match[1]);
assert.ok(fonts.some((url) => url.includes('/geist-latin')) && fonts.some((url) => url.includes('/geist-mono-latin')), 'Geist and Geist Mono are served by the site');
for (const url of fonts) assert.ok(existsSync(join(root, url.slice(1))), `Font file exists: ${url}`);
for (const license of ['OFL-Geist.txt', 'OFL-Geist-Mono.txt']) assert.ok(existsSync(join(root, 'fonts', license)), `Font license ships with the site: ${license}`);

// --- 404, sitemap and robots --------------------------------------------------------------------

assert.match(notFound, /<meta name="robots" content="noindex,nofollow"/, 'The not-found page is not indexed');
assert.equal(attribute(notFound, /<link\b[^>]*rel="canonical"[^>]*>/, 'href'), null, 'The not-found page has no canonical URL');
assert.ok(text(notFound).includes(site.locales['pt-BR'].notFound.title), 'The not-found page shows Portuguese copy without JavaScript');
assert.equal(attribute(notFound, /<[^>]*\bdata-not-found\b[^>]*>/, 'data-title-en'), site.locales.en.notFound.title, 'The not-found page carries the English title');

const sitemap = read(join(root, 'sitemap.xml'));
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, location]) => location).sort();
assert.deepEqual(locations, locales.flatMap(({ prefix }) => routes.map((route) => `${origin}${prefix}${route}`)).sort(), 'Sitemap lists every page in both languages');
for (const [, entry] of sitemap.matchAll(/<url>(.*?)<\/url>/g)) {
  for (const hreflang of ['pt-BR', 'en', 'x-default']) assert.match(entry, new RegExp(`hreflang="${hreflang}"`), `Sitemap entry links ${hreflang}`);
}
const robots = read(join(root, 'robots.txt'));
assert.match(robots, new RegExp(`^Sitemap: ${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/sitemap\\.xml$`, 'm'), 'Robots points to the sitemap');

console.log(`Site smoke tests passed: ${pages.length} pages in ${locales.length} languages, ${slugs.length} projects, ${anchors} in-page anchors, the iris, the CSP hash and the fonts.`);
