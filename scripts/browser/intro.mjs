import assert from 'node:assert/strict';

// Records the opening's steps (data-step on [data-intro]) as the page plays them.
const recordSteps = () => {
  window.introSteps = [];
  new MutationObserver(() => {
    const intro = document.querySelector('[data-intro]');
    if (!intro) return;
    const step = intro.dataset.step;
    if (step && window.introSteps.at(-1) !== step) window.introSteps.push(step);
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-step'], childList: true });
};
const ended = (page) => page.waitForFunction(() => document.querySelector('[data-intro]')?.hidden === true, null, { timeout: 6000 }).then(() => true, () => false);

// The opening, on a first visit to the home.
export default async function intro({ base, open, desktop }) {
  const page = await open(desktop, { intro: true });
  await page.addInitScript(recordSteps);
  await page.goto(`${base}/`);
  assert.ok(await ended(page), 'The opening ends');
  assert.deepEqual(await page.evaluate(() => window.introSteps), ['editor', 'command', 'face', 'eye', 'iris', 'desk'], 'The opening plays its steps in order');
}
