import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { allHtml, read, root } from './helpers.mjs';

// Stylesheets load nothing from other sites, and the fonts they name ship with the site and
// their licences.
export default function checkFonts() {
  const stylesheets = [...new Set(allHtml.flatMap(([, html]) => [...html.matchAll(/<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)">/g)].map((match) => match[1])))];
  assert.ok(stylesheets.length > 0, 'Pages link bundled stylesheets');
  const css = stylesheets.map((href) => read(join(root, href.slice(1)))).join('\n');
  // What CSS loads: url() targets other than data: URIs (whose SVG may name its xmlns), and @import.
  const loaded = [...css.matchAll(/url\(\s*["']?(?!data:)([^"')]+)/g)].map((match) => match[1]);
  assert.deepEqual(loaded.filter((url) => /^(https?:)?\/\//.test(url)), [], 'Stylesheets load nothing from other sites');
  assert.doesNotMatch(css, /@import/, 'Stylesheets import nothing');
  const fonts = [...css.matchAll(/url\(["']?(\/fonts\/[^"')]+)["']?\)/g)].map((match) => match[1]);
  for (const family of ['cormorant-garamond-latin', 'crimson-pro-latin', 'cinzel-latin']) assert.ok(fonts.some((url) => url.includes(`/${family}`)), `${family} is served by the site`);
  for (const url of fonts) assert.ok(existsSync(join(root, url.slice(1))), `Font file exists: ${url}`);
  // The body reads in Crimson Pro, so that is the font fetched before the first paint.
  for (const [path, html] of allHtml) {
    const preloads = [...html.matchAll(/<link rel="preload" href="([^"]+)" as="font"/g)].map((match) => match[1]);
    assert.deepEqual(preloads, ['/fonts/crimson-pro-latin-wght-normal.woff2'], `${path} preloads the body font only`);
  }
  for (const license of ['OFL-Cormorant-Garamond.txt', 'OFL-Crimson-Pro.txt', 'OFL-Cinzel.txt']) assert.ok(existsSync(join(root, 'fonts', license)), `Font license ships with the site: ${license}`);
}
