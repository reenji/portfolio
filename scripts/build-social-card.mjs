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
// The palette of the parchment theme (src/styles/tokens.css).
const INK = '#2a1c13';
const PAPER = '#f8f1df';
const GOLD = '#7a5a17';
// Engraved rays behind the eye, as on the home's medallion (src/components/Iris.astro).
const rays = Array.from({ length: 72 }, (_, index) => {
  const angle = (index / 72) * Math.PI * 2;
  const point = (r) => `${(cx + Math.cos(angle) * r).toFixed(1)} ${(cy + Math.sin(angle) * r * 0.62).toFixed(1)}`;
  return `M${point(outer + 14)}L${point(index % 2 ? outer + 120 : outer + 210)}`;
}).join('');
const eye = `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id="lids"><path d="${lids}"/></clipPath></defs>
  <path d="${rays}" fill="none" stroke="${GOLD}" stroke-opacity=".4" stroke-width="1.4"/>
  <path d="${lids}" fill="${PAPER}"/>
  <g clip-path="url(#lids)">
    <g fill="none" stroke="${INK}" stroke-linecap="round">${iris.paths
      .map(({ d, opacity, width }) => `<path d="${d}" stroke-opacity="${opacity}" stroke-width="${width}"/>`)
      .join('')}</g>
    <circle cx="${cx}" cy="${cy}" r="${outer}" fill="none" stroke="${INK}" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="${pupil}" fill="${INK}"/>
    <circle cx="${cx - 30}" cy="${cy - 32}" r="14" fill="${PAPER}"/>
  </g>
  <path d="${lids}" fill="none" stroke="${INK}" stroke-width="3"/>
</svg>`;
// The printer's ornament of src/components/Ornament.astro.
const half = 'M146 12c-6 0-9-6-15-6s-8 5-4 7 6-1 4-3M127 12H8M120 12c-5-4-12-4-16 0 4 4 11 4 16 0z';
const ornament = `<svg class="ornament" viewBox="0 0 320 24" xmlns="http://www.w3.org/2000/svg">
  <g fill="none" stroke="#8a6a32" stroke-width="1.1" stroke-linecap="round"><path d="${half}"/><path d="${half}" transform="matrix(-1 0 0 1 320 0)"/></g>
  <path d="M160 3l9 9-9 9-9-9z" fill="#8a6a32"/><path d="M160 8l4 4-4 4-4-4z" fill="#f2e8d0"/>
</svg>`;
const corner = (position) => `<i class="corner ${position}"></i>`;

const card = (copy) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Cormorant Garamond"; font-style: italic; font-weight: 300 700; src: ${font('cormorant-garamond-latin-wght-italic.woff2')} format("woff2"); }
@font-face { font-family: Cinzel; font-weight: 400 900; src: ${font('cinzel-latin-wght-normal.woff2')} format("woff2"); }
html, body { margin: 0; }
body { box-sizing: border-box; width: 1200px; height: 630px; padding: 28px; background: #f2e8d0 radial-gradient(ellipse at center, transparent 55%, rgba(110, 70, 20, .18) 100%); color: ${INK}; }
.sheet { position: relative; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr) 470px; align-items: center; gap: 40px; height: 100%; padding: 0 56px 0 72px; border: 1px solid #8a6a32; box-shadow: inset 0 0 0 7px #f2e8d0, inset 0 0 0 8px #c6ae80; }
.corner { position: absolute; width: 30px; height: 30px; border: 0 solid #8a6a32; }
.tl { top: 14px; left: 14px; border-width: 2px 0 0 2px; } .tr { top: 14px; right: 14px; border-width: 2px 2px 0 0; }
.bl { bottom: 14px; left: 14px; border-width: 0 0 2px 2px; } .br { bottom: 14px; right: 14px; border-width: 0 2px 2px 0; }
.text { min-width: 0; text-align: center; }
.ornament { display: block; width: 260px; margin: 0 auto; }
.overline { margin: 26px 0 16px; color: #7b1e2b; font: 600 17px/1 Cinzel, serif; letter-spacing: .32em; text-transform: uppercase; }
h1 { margin: 0; padding: 4px 0 14px; border-block: 3px double #8a6a32; font: italic 600 150px/.95 "Cormorant Garamond", serif; overflow-wrap: normal; }
.role { margin: 22px 0 26px; font: 500 22px/1.3 Cinzel, serif; letter-spacing: .24em; text-transform: uppercase; }
.medallion { display: grid; place-items: center; height: 330px; overflow: hidden; border-radius: 50%; border: 2px solid #8a6a32; background: radial-gradient(ellipse at center, ${PAPER} 40%, #f2e8d0 100%); box-shadow: 0 0 0 6px #f2e8d0, 0 0 0 7px #8a6a32, 0 0 0 11px #f2e8d0, 0 0 0 12px #c6ae80; outline: 3px dotted #8a6a32; outline-offset: 20px; }
.medallion svg { width: 112%; }
</style></head><body><div class="sheet">${['tl', 'tr', 'bl', 'br'].map(corner).join('')}<div class="text">${ornament}<p class="overline">${escape(copy.home.overline)}</p><h1>${escape(site.person.name)}</h1><p class="role">${escape(copy.hero.role)}</p>${ornament}</div><div class="medallion">${eye}</div></div></body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [locale, file] of [['pt-BR', 'social-card-pt-br.png'], ['en', 'social-card-en.png']]) {
    await page.setContent(card(site.locales[locale]));
    await page.evaluate(() => document.fonts.ready);
    // The card was drawn for a short name: a longer one shrinks until its longest word fits.
    await page.evaluate(() => {
      const name = document.querySelector('h1');
      for (let size = 150; name.scrollWidth > name.clientWidth && size > 56; size -= 4) name.style.fontSize = `${size - 4}px`;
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
