import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  STRESS_NAME, buildStressCopy, desktop, overflowPast, removeStressCopy, root, runInCopy, serve, site, slugs, startBrowser,
} from './browser/harness.mjs';
import landing from './browser/landing.mjs';
import language from './browser/language.mjs';
import opening from './browser/opening.mjs';
import phone from './browser/phone.mjs';
import print from './browser/print.mjs';
import project from './browser/project.mjs';
import still from './browser/still.mjs';

// Runs the built pages in a real browser: the smoke test reads HTML, this one runs the scripts.
assert.ok(existsSync(join(root, 'index.html')), 'Run npm run build before test:browser');
const server = await serve(root);
const base = `http://127.0.0.1:${server.address().port}`;
let stressCopy;
let stressServer;
const { browser, errors, open } = await startBrowser();
const ctx = { base, open, overflowPast, site, slugs, desktop };

try {
  const page = await open(desktop);
  await language(ctx);
  await opening(ctx);

  await project(ctx);

  await still(ctx);

  await landing(ctx);

  await print(ctx);

  await phone(ctx);

  // Unknown routes get the 404 page, in English under /en/.
  const missing = await page.goto(`${base}/rota-inexistente/`);
  assert.equal(missing.status(), 404, 'Unknown routes answer 404');
  assert.equal(await page.locator('[data-not-found]').count(), 1, 'Unknown routes show the custom 404 page');
  await page.goto(`${base}/en/rota-inexistente/`);
  assert.equal((await page.textContent('h1')).trim(), site.locales.en.notFound.title, 'English unknown routes show the English 404 copy');
  assert.equal(await page.getAttribute('html', 'lang'), 'en', 'The English 404 page declares English');

  // What the owner changes next must not break the layout: a longer name, a hyphenated title.
  stressCopy = buildStressCopy();
  stressServer = await serve(join(stressCopy, 'dist'));
  const stressBase = `http://127.0.0.1:${stressServer.address().port}`;
  for (const width of [390, 320]) {
    const small = await open({ viewport: { width, height: 800 }, hasTouch: true, isMobile: true });
    for (const route of ['/', '/en/', '/projetos/olhos-de-deus/', '/en/projetos/olhos-de-deus/']) {
      await small.goto(stressBase + route);
      const overflow = await overflowPast(small, width);
      assert.ok(overflow <= 0, `With a longer name and a hyphenated title, ${route} fits a ${width} px screen (${overflow}px too wide)`);
    }
  }
  for (const [label, options] of [['', {}], [' without JavaScript', { javaScriptEnabled: false }]]) {
    const wide = await open({ viewport: { width: 1280, height: 800 }, ...options });
    await wide.goto(`${stressBase}/`);
    const spill = await wide.evaluate(() => {
      const name = document.querySelector('.name');
      return name.scrollWidth - name.clientWidth;
    });
    assert.ok(spill <= 1, `"${STRESS_NAME}" stays in its column at 1280 px${label} (${spill}px over)`);
  }
  // The link preview card takes the longer name too: the script stops when the name does not fit.
  runInCopy(stressCopy, join(stressCopy, 'scripts', 'build-social-card.mjs'));

  assert.deepEqual(errors, [], 'Pages run without script errors');
  console.log('Browser tests passed: opening sequence, project preview, language choice, project page, reduced motion, no JavaScript, phone layout and menu, 404 pages, a longer name and a hyphenated title.');
} finally {
  await browser.close();
  server.close();
  stressServer?.close();
  if (stressCopy) removeStressCopy(stressCopy);
}
