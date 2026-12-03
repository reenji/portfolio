import assert from 'node:assert/strict';

// Parchment is the default: #F2E8D0 paper with #2A1C13 sepia ink, on the home and a project
// page. The mahogany dark theme is html[data-theme="escuro"].
export default async function theme({ base, open, desktop }) {
  const page = await open(desktop);
  const colours = () => page.evaluate(() => {
    const body = getComputedStyle(document.body);
    return { background: body.backgroundColor, text: body.color };
  });
  for (const path of ['/', '/projetos/jarvis/']) {
    await page.goto(base + path);
    assert.deepEqual(await colours(), { background: 'rgb(242, 232, 208)', text: 'rgb(42, 28, 19)' }, `${path} is parchment with sepia ink`);
  }
  await page.goto(`${base}/`);
  await page.evaluate(() => { document.documentElement.dataset.theme = 'escuro'; });
  assert.deepEqual(await colours(), { background: 'rgb(28, 17, 14)', text: 'rgb(239, 226, 198)' }, 'data-theme="escuro" turns the page mahogany with ivory text');

  // A saved dark theme is applied before the body exists, so the page never flashes parchment.
  // The page script runs after parsing, so only the inline script in the head can do this.
  const saved = await open(desktop);
  await saved.addInitScript(() => {
    try { localStorage.setItem('tema', 'escuro'); } catch {}
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      window.themeAtBody = document.documentElement.dataset.theme ?? null;
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  for (const path of ['/', '/en/']) {
    await saved.goto(base + path);
    assert.equal(await saved.evaluate(() => window.themeAtBody), 'escuro', `A saved dark theme is set before the body on ${path}`);
  }

  // The theme button switches the theme, remembers it, and the choice survives a reload and a
  // language switch.
  const chooser = await open(desktop);
  await chooser.goto(`${base}/`);
  const button = chooser.locator('[data-theme-toggle]');
  assert.equal(await button.count(), 1, 'The page has a theme button');
  assert.equal(await button.getAttribute('aria-pressed'), 'false', 'The dark theme starts off');
  await button.click();
  assert.equal(await chooser.getAttribute('html', 'data-theme'), 'escuro', 'The button turns on the dark theme');
  assert.equal(await button.getAttribute('aria-pressed'), 'true', 'The button shows the dark theme is on');
  assert.equal(await chooser.evaluate(() => localStorage.getItem('tema')), 'escuro', 'The choice is saved');
  await chooser.reload();
  assert.equal(await chooser.getAttribute('html', 'data-theme'), 'escuro', 'The dark theme survives a reload');
  assert.equal(await chooser.locator('[data-theme-toggle]').getAttribute('aria-pressed'), 'true', 'After a reload the button still shows the dark theme is on');
  await Promise.all([chooser.waitForURL(`${base}/en/`), chooser.click('[data-lang="en"]')]);
  assert.equal(await chooser.getAttribute('html', 'data-theme'), 'escuro', 'The dark theme survives a language switch');
  await chooser.locator('[data-theme-toggle]').click();
  assert.equal(await chooser.getAttribute('html', 'data-theme'), null, 'The button turns the dark theme off again');
  assert.equal(await chooser.evaluate(() => localStorage.getItem('tema')), 'claro', 'Turning it off is saved too');

  // With storage blocked (private windows, strict settings) the button still switches the theme,
  // without a script error.
  const blocked = await open(desktop);
  const blockedErrors = [];
  blocked.on('pageerror', (error) => blockedErrors.push(error.message));
  await blocked.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Storage is blocked', 'SecurityError'); } });
  });
  await blocked.goto(`${base}/`);
  await blocked.locator('[data-theme-toggle]').click();
  assert.equal(await blocked.getAttribute('html', 'data-theme'), 'escuro', 'The button switches the theme with storage blocked');
  assert.deepEqual(blockedErrors, [], 'Blocked storage raises no script error');

  // The browser's own chrome follows the theme, on a switch and on a load with the dark saved.
  const chrome = await open(desktop);
  const themeColor = () => chrome.getAttribute('meta[name="theme-color"]', 'content');
  await chrome.goto(`${base}/`);
  assert.equal(await themeColor(), '#f2e8d0', 'theme-color is parchment by default');
  await chrome.locator('[data-theme-toggle]').click();
  assert.equal(await themeColor(), '#1c110e', 'theme-color follows the switch to the dark theme');
  await chrome.reload();
  assert.equal(await themeColor(), '#1c110e', 'theme-color follows a saved dark theme on load');
}
