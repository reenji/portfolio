import assert from 'node:assert/strict';
import { join } from 'node:path';
import { STRESS_NAME, buildStressCopy, removeStressCopy, runInCopy, serve } from './harness.mjs';

// What the owner changes next must not break the layout: a longer name and a hyphenated title,
// built into a copy of the site that is served beside the real build and removed afterwards.
export default async function stress({ open, overflowPast }) {
  const copy = buildStressCopy();
  const server = await serve(join(copy, 'dist'));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const width of [390, 320]) {
      const page = await open({ viewport: { width, height: 800 }, hasTouch: true, isMobile: true });
      for (const route of ['/', '/en/', '/projetos/olhos-de-deus/', '/en/projetos/olhos-de-deus/']) {
        await page.goto(base + route);
        const overflow = await overflowPast(page, width);
        assert.ok(overflow <= 0, `With a longer name and a hyphenated title, ${route} fits a ${width} px screen (${overflow}px too wide)`);
      }
    }
    for (const [label, options] of [['', {}], [' without JavaScript', { javaScriptEnabled: false }]]) {
      const page = await open({ viewport: { width: 1280, height: 800 }, ...options });
      await page.goto(`${base}/`);
      const spill = await page.evaluate(() => {
        const name = document.querySelector('.masthead-name');
        return name.scrollWidth - name.clientWidth;
      });
      assert.ok(spill <= 1, `"${STRESS_NAME}" stays in its column at 1280 px${label} (${spill}px over)`);
    }
    // The link preview card takes the longer name too: the script stops when the name does not fit.
    runInCopy(copy, join(copy, 'scripts', 'build-social-card.mjs'));
  } finally {
    server.close();
    removeStressCopy(copy);
  }
}
