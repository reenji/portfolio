import assert from 'node:assert/strict';

// "Ver trabalhos" lands on the work with the technology band out of sight, not parked under the
// fixed navigation.
export default async function landing({ base, open, desktop }) {
  for (const [label, options] of [['desktop', desktop], ['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]]) {
    const page = await open(options);
    await page.goto(`${base}/`);
    await page.click('.hero .btn');
    await page.waitForFunction(() => {
      const band = document.querySelector('[data-marquee]').getBoundingClientRect();
      const title = document.querySelector('#trabalhos-title').getBoundingClientRect();
      const nav = document.querySelector('[data-nav]').getBoundingClientRect();
      return band.bottom <= 0 && title.top >= nav.bottom;
    }, null, { timeout: 4000 }).catch(() => assert.fail(`"Ver trabalhos" leaves the technology band under the navigation (${label})`));
  }
}
