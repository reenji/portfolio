import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  allHtml, attribute, decodeHtml, frontMatter, locales, notFound, origin, page, pages, projectFiles, read, root, routes, site, slugs, text,
} from './smoke/helpers.mjs';
import checkCopy from './smoke/copy.mjs';
import checkInline from './smoke/inline.mjs';
import checkLinks from './smoke/links.mjs';
import checkPages from './smoke/pages.mjs';

// Checks the built site in dist/: both languages, metadata, links, copy and project parity,
// the iris, the CSP and the fonts. Run `npm run build` first.

// --- Copy and projects --------------------------------------------------------------------------

checkCopy();

assert.ok(slugs.length > 0, 'There is at least one project');
assert.deepEqual(projectFiles('en'), projectFiles('pt-br'), 'Every project exists in both languages');

checkPages();

// --- Home ---------------------------------------------------------------------------------------

for (const { lang, prefix, folder } of locales) {
  const home = page(lang, '/').html;
  const homeText = text(home);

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

const anchors = checkLinks();

checkInline();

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

const sitemap = read(join(root, 'sitemap.xml'));
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, location]) => location).sort();
assert.deepEqual(locations, locales.flatMap(({ prefix }) => routes.map((route) => `${origin}${prefix}${route}`)).sort(), 'Sitemap lists every page in both languages');
for (const [, entry] of sitemap.matchAll(/<url>(.*?)<\/url>/g)) {
  for (const hreflang of ['pt-BR', 'en', 'x-default']) assert.match(entry, new RegExp(`hreflang="${hreflang}"`), `Sitemap entry links ${hreflang}`);
}
const robots = read(join(root, 'robots.txt'));
assert.match(robots, new RegExp(`^Sitemap: ${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/sitemap\\.xml$`, 'm'), 'Robots points to the sitemap');

console.log(`Site smoke tests passed: ${pages.length} pages in ${locales.length} languages, ${slugs.length} projects, ${anchors} in-page anchors, the iris, the CSP hash and the fonts.`);
