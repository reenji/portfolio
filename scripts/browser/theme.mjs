import assert from 'node:assert/strict';

// The dark theme is the default: a black page with #FAFAF8 text, on the home and a project page.
export default async function theme({ base, open, desktop }) {
  const page = await open(desktop);
  for (const path of ['/', '/projetos/jarvis/']) {
    await page.goto(base + path);
    const colours = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      return { background: body.backgroundColor, text: body.color };
    });
    assert.deepEqual(colours, { background: 'rgb(0, 0, 0)', text: 'rgb(250, 250, 248)' }, `${path} is black with #FAFAF8 text`);
  }

  // The light theme is the owner's first palette, under html[data-theme="claro"].
  await page.goto(`${base}/`);
  const light = await page.evaluate(() => {
    document.documentElement.dataset.theme = 'claro';
    const body = getComputedStyle(document.body);
    return { background: body.backgroundColor, text: body.color };
  });
  assert.deepEqual(light, { background: 'rgb(250, 250, 248)', text: 'rgb(23, 23, 23)' }, 'data-theme="claro" turns the page #FAFAF8 with #171717 text');

  // A saved light theme is applied before the body exists, so the page never flashes black. The
  // page script runs after parsing, so only the inline script in the head can do this.
  const saved = await open(desktop);
  await saved.addInitScript(() => {
    try { localStorage.setItem('tema', 'claro'); } catch {}
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      window.themeAtBody = document.documentElement.dataset.theme ?? null;
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  for (const path of ['/', '/en/']) {
    await saved.goto(base + path);
    assert.equal(await saved.evaluate(() => window.themeAtBody), 'claro', `A saved light theme is set before the body on ${path}`);
  }

  // The theme button switches the theme, remembers it, and the choice survives a reload and a
  // language switch.
  const chooser = await open(desktop);
  await chooser.goto(`${base}/`);
  const button = chooser.locator('[data-theme-toggle]');
  assert.equal(await button.count(), 1, 'The page has a theme button');
  assert.equal(await button.getAttribute('aria-pressed'), 'false', 'The light theme starts off');
  await button.click();
  assert.equal(await chooser.getAttribute('html', 'data-theme'), 'claro', 'The button turns on the light theme');
  assert.equal(await button.getAttribute('aria-pressed'), 'true', 'The button shows the light theme is on');
  assert.equal(await chooser.evaluate(() => localStorage.getItem('tema')), 'claro', 'The choice is saved');
  await chooser.reload();
  assert.equal(await chooser.getAttribute('html', 'data-theme'), 'claro', 'The light theme survives a reload');
  assert.equal(await chooser.locator('[data-theme-toggle]').getAttribute('aria-pressed'), 'true', 'After a reload the button still shows the light theme is on');
  await Promise.all([chooser.waitForURL(`${base}/en/`), chooser.click('[data-lang="en"]')]);
  assert.equal(await chooser.getAttribute('html', 'data-theme'), 'claro', 'The light theme survives a language switch');
  await chooser.locator('[data-theme-toggle]').click();
  assert.equal(await chooser.getAttribute('html', 'data-theme'), null, 'The button turns the light theme off again');
  assert.equal(await chooser.evaluate(() => localStorage.getItem('tema')), 'escuro', 'Turning it off is saved too');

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
  assert.equal(await blocked.getAttribute('html', 'data-theme'), 'claro', 'The button switches the theme with storage blocked');
  assert.deepEqual(blockedErrors, [], 'Blocked storage raises no script error');

  // The browser's own chrome follows the theme: theme-color is black on the dark theme and
  // #FAFAF8 on the light one, on a switch and on a load with the light theme saved.
  const chrome = await open(desktop);
  const themeColor = () => chrome.getAttribute('meta[name="theme-color"]', 'content');
  await chrome.goto(`${base}/`);
  assert.equal(await themeColor(), '#000000', 'theme-color is black on the dark theme');
  await chrome.locator('[data-theme-toggle]').click();
  assert.equal(await themeColor(), '#fafaf8', 'theme-color follows the switch to the light theme');
  await chrome.reload();
  assert.equal(await themeColor(), '#fafaf8', 'theme-color follows a saved light theme on load');
}
