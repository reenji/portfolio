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

  // A key, a click, a tap or a scroll skips to the desk at once.
  const skips = {
    key: (target) => target.keyboard.press('Escape'),
    click: (target) => target.mouse.click(600, 400),
    scroll: (target) => target.mouse.wheel(0, 200),
  };
  for (const [label, act] of Object.entries(skips)) {
    const target = await open(desktop, { intro: true });
    await target.goto(`${base}/`);
    await target.waitForTimeout(400);
    await act(target);
    // A wheel event reaches the page a moment after Playwright sends it.
    const skipped = await target.waitForFunction(() => document.querySelector('[data-intro]').hidden, null, { timeout: 500 }).then(() => true, () => false);
    assert.ok(skipped, `A ${label} skips the opening`);
  }
  const touch = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, { intro: true });
  await touch.goto(`${base}/`);
  await touch.waitForTimeout(400);
  await touch.touchscreen.tap(200, 400);
  assert.equal(await touch.evaluate(() => document.querySelector('[data-intro]').hidden), true, 'A tap skips the opening');

  // A skip button shows during the opening, takes the keyboard's focus and ends it.
  const keyboard = await open(desktop, { intro: true });
  await keyboard.goto(`${base}/`);
  await keyboard.waitForTimeout(300);
  const button = keyboard.locator('button[data-intro-skip]');
  assert.ok(await button.isVisible(), 'The opening has a visible skip button');
  await button.focus();
  assert.equal(await keyboard.evaluate(() => document.activeElement?.matches('[data-intro-skip]')), true, 'The skip button takes the focus');
  await keyboard.keyboard.press('Enter');
  assert.deepEqual(await keyboard.evaluate(() => [document.querySelector('[data-intro]').hidden, document.querySelector('[data-intro-skip]').hidden]), [true, true], 'The skip button ends the opening and goes with it');

  // Once per session: a reload, or another visit in the same tab, goes straight to the desk.
  const again = await open(desktop, { intro: true });
  await again.goto(`${base}/`);
  await again.keyboard.press('Escape');
  await again.reload();
  await again.waitForTimeout(200);
  assert.equal(await again.evaluate(() => document.querySelector('[data-intro]').hidden), true, 'The opening does not run again after a reload');

  // With session storage blocked the opening still ends, and the page works, without an error.
  const blocked = await open(desktop, { intro: true });
  const errors = [];
  blocked.on('pageerror', (error) => errors.push(error.message));
  await blocked.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('Storage is blocked', 'SecurityError'); } });
  });
  await blocked.goto(`${base}/`);
  const over = await ended(blocked);
  assert.deepEqual([over, errors], [true, []], 'With session storage blocked the opening ends without an error');
  assert.equal(await blocked.evaluate(() => document.documentElement.classList.contains('is-ready')), true, 'With session storage blocked the rest of the page runs');

  // No opening with reduced motion, nor on arriving by a link to one of the terminal's answers.
  for (const [label, options, path] of [['with reduced motion', { ...desktop, reducedMotion: 'reduce' }, '/'], ['on a link to an answer', desktop, '/#cmd-stack']]) {
    const target = await open(options, { intro: true });
    await target.goto(base + path);
    await target.waitForTimeout(200);
    assert.equal(await target.evaluate(() => document.querySelector('[data-intro]').hidden), true, `No opening ${label}`);
  }

  // During the opening the keyboard reaches only the skip button; nothing behind it takes the
  // focus. Afterwards the focus is in the terminal.
  const keys = await open(desktop, { intro: true });
  await keys.goto(`${base}/`);
  await keys.waitForTimeout(200);
  const reached = [];
  for (let press = 0; press < 4; press += 1) {
    await keys.keyboard.press('Tab');
    reached.push(await keys.evaluate(() => document.activeElement?.matches('[data-intro-skip]') ? 'skip' : document.activeElement?.tagName.toLowerCase()));
  }
  assert.equal(reached[0], 'skip', 'The first Tab reaches the skip button');
  assert.ok(reached.every((name) => name === 'skip' || name === 'body'), `Only the skip button takes the focus during the opening (${reached})`);
  await keys.keyboard.press('Escape');
  assert.equal(await keys.evaluate(() => document.querySelector('#terminal').contains(document.activeElement)), true, 'After the opening the focus is in the terminal');

  // Arriving by a link to an answer counts as the session's visit: going home afterwards does not
  // drop the opening in the middle of it.
  const linked = await open(desktop, { intro: true });
  await linked.goto(`${base}/#cmd-projetos`);
  await linked.goto('about:blank');
  await linked.goto(`${base}/`);
  await linked.waitForTimeout(200);
  assert.equal(await linked.evaluate(() => document.querySelector('[data-intro]').hidden), true, 'After arriving by a link, the home does not play the opening');
}
