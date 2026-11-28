import assert from 'node:assert/strict';

// How the terminal's answers are laid out, at 1440 and 390 px.
export default async function answers({ base, open, desktop }) {
  const widths = [['1440', desktop], ['390', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]];
  for (const [label, options] of widths) {
    const page = await open(options);
    await page.goto(`${base}/`);
    // fetch: keys in one column, values in the next, every value starting at the same x.
    const fetch = await page.evaluate(() => [...document.querySelectorAll('#cmd-fetch .fetch-row')].map((row) => ({ key: row.querySelector('dt').getBoundingClientRect().toJSON(), value: row.querySelector('dd').getBoundingClientRect().toJSON() })));
    assert.equal(new Set(fetch.map(({ value }) => Math.round(value.left))).size, 1, `fetch values line up at ${label} px`);
    assert.ok(fetch.every(({ key, value }) => value.left > key.left && Math.abs(value.top - key.top) < 2), `fetch keys and values share a row at ${label} px`);
  }
}
