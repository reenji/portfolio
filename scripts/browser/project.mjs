import assert from 'node:assert/strict';

// A project page names itself, lists its history, and its sections appear once scrolled to, even
// a case study much taller than the screen.
export default async function project({ base, open, desktop }) {
  const page = await open(desktop);
  await page.goto(`${base}/projetos/jarvis/`);
  assert.equal(await page.getByRole('heading', { level: 1, name: 'Jarvis' }).count(), 1, 'The Jarvis page is headed by its title');
  assert.ok(await page.locator('#historico li').count() > 0, 'The Jarvis page lists its history');
  await page.locator('#historico').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#historico .case-body')).opacity === '1', null, { timeout: 4000 });

  const longRead = await open(desktop);
  await longRead.addInitScript(() => {
    new MutationObserver((_, observer) => {
      const body = document.querySelector('.case-body');
      if (!body) return;
      const filler = document.createElement('div');
      filler.style.height = '9000px';
      body.append(filler);
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await longRead.goto(`${base}/projetos/jarvis/`);
  await longRead.evaluate(() => document.querySelector('.case-body').scrollIntoView());
  await longRead.waitForFunction(() => getComputedStyle(document.querySelector('.case-body')).opacity === '1', null, { timeout: 4000 })
    .catch(() => assert.fail('A case study taller than the screen never appears'));
}
