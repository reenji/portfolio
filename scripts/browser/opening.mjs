import assert from 'node:assert/strict';

// The home page's own motion: the iris opening and its counter, and the blink when the cursor
// reaches the eye.
export default async function opening({ base, open, desktop }) {
  const page = await open(desktop);

  // The opening draws the whole iris and counts every commit. The counter is rendered with the
  // total, so it is read only once the sweep is over.
  await page.goto(`${base}/`);
  const commits = await page.getAttribute('[data-iris]', 'data-commits');
  await page.waitForFunction(
    () => document.querySelectorAll('[data-iris] path[data-tone]:not(.is-on)').length === 0 && document.querySelector('.iris-pupil')?.classList.contains('is-on'),
    null,
    { timeout: 8000 },
  );
  await page.waitForFunction((total) => document.querySelector('[data-count]')?.textContent === total, commits, { timeout: 4000 });

  // After its opening blink, the eye blinks again when the cursor reaches it.
  await page.waitForFunction(() => performance.now() > 2800 && !document.querySelector('[data-iris]').classList.contains('is-blinking'), null, { timeout: 6000 });
  await page.mouse.move(5, 5);
  await page.locator('[data-iris]').hover();
  await page.waitForFunction(() => document.querySelector('[data-iris]').classList.contains('is-blinking'), null, { timeout: 2000 })
    .catch(() => assert.fail('The eye does not blink when the cursor reaches it'));
}
