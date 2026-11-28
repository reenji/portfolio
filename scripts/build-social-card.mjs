// Renders the link preview images (public/social-card-pt-br.png and public/social-card-en.png,
// 1200x630) with the name and role from src/site.json and the commit iris. Run it again after
// changing the name: `npm run social-card`.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { IRIS_GEOMETRY, buildIris, loadHistory } from '../src/lib/iris.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const site = JSON.parse(readFileSync(new URL('../src/site.json', import.meta.url), 'utf8'));
const snapshot = JSON.parse(readFileSync(new URL('../src/data/iris.json', import.meta.url), 'utf8'));
const iris = buildIris(loadHistory(root, snapshot));
const font = (file) => `url(data:font/woff2;base64,${readFileSync(new URL(`../public/fonts/${file}`, import.meta.url)).toString('base64')})`;
const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const { cx, cy, outer, pupil, lids, viewBox } = IRIS_GEOMETRY;
const eye = `<svg viewBox="${viewBox}" width="560" xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id="lids"><path d="${lids}"/></clipPath></defs>
  <g clip-path="url(#lids)">
    <g fill="none" stroke="#171717" stroke-linecap="round">${iris.paths
      .map(({ d, opacity, width }) => `<path d="${d}" stroke-opacity="${opacity}" stroke-width="${width}"/>`)
      .join('')}</g>
    <circle cx="${cx}" cy="${cy}" r="${outer}" fill="none" stroke="#171717" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="${pupil}" fill="#171717"/>
    <circle cx="${cx - 30}" cy="${cy - 32}" r="14" fill="#fafaf8"/>
  </g>
  <path d="${lids}" fill="none" stroke="#171717" stroke-width="2"/>
</svg>`;

const card = (copy) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Geist; font-weight: 100 900; src: ${font('geist-latin.woff2')} format("woff2"); }
@font-face { font-family: "Geist Mono"; font-weight: 100 900; src: ${font('geist-mono-latin.woff2')} format("woff2"); }
html, body { margin: 0; }
body { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; width: 1200px; height: 630px; padding: 0 56px 0 80px; background: #fafaf8; color: #171717; font-family: Geist, sans-serif; }
h1 { margin: 0 0 18px; font-size: 136px; font-weight: 600; line-height: .86; letter-spacing: -.055em; }
p { margin: 0; font-size: 36px; font-weight: 500; letter-spacing: -.02em; }
small { display: block; margin-top: 28px; color: #6e6e6e; font: 400 22px "Geist Mono", monospace; }
</style></head><body><div><h1>${escape(site.person.name)}</h1><p>${escape(copy.hero.role)}</p><small>${escape(copy.hero.status)}</small></div>${eye}</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [locale, file] of [['pt-BR', 'social-card-pt-br.png'], ['en', 'social-card-en.png']]) {
    await page.setContent(card(site.locales[locale]));
    await page.evaluate(() => document.fonts.ready);
    // The card was drawn for a short name: a longer one shrinks until its longest word fits.
    await page.evaluate(() => {
      const name = document.querySelector('h1');
      for (let size = 136; name.scrollWidth > name.clientWidth && size > 56; size -= 4) name.style.fontSize = `${size - 4}px`;
    });
    // The name has to fit beside the eye, or the card is no use.
    const spill = await page.evaluate(() => {
      const name = document.querySelector('h1');
      return Math.max(name.scrollWidth - name.clientWidth, document.documentElement.scrollWidth - innerWidth);
    });
    if (spill > 1) throw new Error(`The name does not fit the link preview card (${spill}px over)`);
    await page.screenshot({ path: fileURLToPath(new URL(`../public/${file}`, import.meta.url)) });
    console.log(`public/${file}: ${iris.commits} commits in the iris`);
  }
} finally {
  await browser.close();
}
