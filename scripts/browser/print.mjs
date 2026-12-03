import assert from 'node:assert/strict';

// Printing, or saving as PDF, gives the whole broadsheet in sepia ink on white, every chapter
// shown, and without the top bar or the contents line. Even from the dark theme.
export default async function print({ base, open, desktop }) {
  const page = await open(desktop);
  await page.addInitScript(() => { try { localStorage.setItem('tema', 'escuro'); } catch {} });
  await page.goto(`${base}/`);
  await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
  await page.emulateMedia({ media: 'print' });
  const inPrint = await page.evaluate(() => {
    const opaque = (element) => {
      for (let node = element; node instanceof Element; node = node.parentElement) {
        if (Number(getComputedStyle(node).opacity) < 1) return false;
      }
      return true;
    };
    const ink = (element) => Boolean(element) && getComputedStyle(element).color === 'rgb(42, 28, 19)';
    return {
      chapters: [...document.querySelectorAll('.chapter [data-reveal], .chapter .medallion')].every((element) => opaque(element) && element.getBoundingClientRect().height > 0),
      dark: ink(document.querySelector('.masthead-name')) && ink(document.querySelector('.about-intro')) && ink(document.querySelector('.work-title')),
      paper: getComputedStyle(document.body).backgroundColor === 'rgb(255, 255, 255)',
      topbar: getComputedStyle(document.querySelector('[data-topbar]')).display === 'none',
      nav: getComputedStyle(document.querySelector('.masthead-nav')).display === 'none',
    };
  });
  assert.deepEqual(inPrint, { chapters: true, dark: true, paper: true, topbar: true, nav: true }, 'Printing shows every chapter in sepia ink on white, without the top bar');
}
