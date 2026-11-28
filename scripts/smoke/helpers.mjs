// What every smoke check reads: the built pages in dist/, the copy in src/site.json, the project
// files and a few small HTML readers. Run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const root = resolve('dist');
assert.ok(existsSync(join(root, 'index.html')), 'Run npm run build before test:smoke');
export const read = (path) => readFileSync(path, 'utf8');
export const site = JSON.parse(read(resolve('src', 'site.json')));

export const locales = [
  { lang: 'pt-BR', prefix: '', folder: 'pt-br', ogLocale: 'pt_BR' },
  { lang: 'en', prefix: '/en', folder: 'en', ogLocale: 'en_US' },
];
export const projectFiles = (folder) => readdirSync(resolve('src', 'content', 'projects', folder)).filter((file) => file.endsWith('.md')).sort();
export const slugs = projectFiles('pt-br').map((file) => file.slice(0, -3));

// The front matter fields the pages depend on, read without a YAML parser.
export function frontMatter(folder, slug) {
  const head = read(resolve('src', 'content', 'projects', folder, `${slug}.md`)).match(/^---\n([\s\S]*?)\n---/)[1];
  const field = (name) => head.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^"(.*)"$/, '$1');
  return { title: field('title'), summary: field('summary'), cover: field('cover'), coverAlt: field('coverAlt'), hasHistory: /^history:\s*\n\s+-/m.test(head) };
}

export function decodeHtml(value) {
  const entities = { amp: '&', quot: '"', lt: '<', gt: '>', apos: "'", '#39': "'", '#x27': "'" };
  return value.replace(/&(amp|quot|lt|gt|apos|#39|#x27);/g, (_, entity) => entities[entity]);
}
export function attribute(html, tagPattern, name) {
  const value = html.match(tagPattern)?.[0]?.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
  return value === undefined ? null : decodeHtml(value);
}
export const text = (html) => decodeHtml(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

export const routes = ['/', ...slugs.map((slug) => `/projetos/${slug}/`)];
export const pages = locales.flatMap((locale) => routes.map((route) => {
  const path = `${locale.prefix}${route}`;
  const file = join(root, path.slice(1), 'index.html');
  assert.ok(existsSync(file), `Build output includes ${path}`);
  return { ...locale, route, path, html: read(file) };
}));
export const page = (lang, route) => pages.find((entry) => entry.lang === lang && entry.route === route);
export const notFound = read(join(root, '404.html'));
export const allHtml = [...pages.map(({ path, html }) => [path, html]), ['/404.html', notFound]];

// The site's origin, from the first page's canonical URL; the page checks hold every page to it.
const firstCanonical = attribute(pages[0].html, /<link\b[^>]*rel="canonical"[^>]*>/, 'href');
export const origin = firstCanonical ? new URL(firstCanonical).origin : null;
