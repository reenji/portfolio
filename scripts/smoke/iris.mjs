import assert from 'node:assert/strict';
import { attribute, locales, page } from './helpers.mjs';

// Each home draws the commit iris: commits and changes on the SVG, the caption counting the same
// commits, and one stroke per changed file.
export default function checkIris() {
  for (const { lang } of locales) {
    const home = page(lang, '/').html;
    const svg = home.match(/<svg\b[^>]*\bdata-iris\b[^>]*>/)?.[0];
    assert.ok(svg, `${lang} home draws the iris`);
    const commits = Number(attribute(svg, /<svg\b[^>]*>/, 'data-commits'));
    const changes = Number(attribute(svg, /<svg\b[^>]*>/, 'data-changes'));
    assert.ok(commits > 0 && changes >= commits, `${lang} iris has commits (${commits}) and changes (${changes})`);
    assert.equal(Number(home.match(/\bdata-count="(\d+)"[^>]*>(\d+)</)?.[2]), commits, `${lang} caption counts the commits the iris draws`);
    const strokes = [...home.matchAll(/<path data-tone="\d+" d="([^"]+)"/g)].reduce((total, [, d]) => total + (d.match(/M/g) || []).length, 0);
    assert.equal(strokes, changes, `${lang} iris draws one stroke per changed file`);
  }
}
