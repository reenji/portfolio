import assert from 'node:assert/strict';

// Printing, or saving as PDF, gives the whole page, parts not yet scrolled to included. Browsers
// leave dark backgrounds out of print by default, so the contact text has to print dark.
export default async function print({ base, open, desktop }) {
  const page = await open(desktop);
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
    const ink = (element) => getComputedStyle(element).color === 'rgb(23, 23, 23)';
    return {
      works: [...document.querySelectorAll('.work')].every(opaque),
      skills: [...document.querySelectorAll('.skill')].every(opaque),
      about: [...document.querySelectorAll('.about-text .w')].every(ink),
      contact: opaque(document.querySelector('.contact-title')) && ink(document.querySelector('.contact-title')) && ink(document.querySelector('.contact-main')),
      button: ink(document.querySelector('.hero .btn')),
      controls: getComputedStyle(document.querySelector('.marquee-toggle')).display === 'none',
    };
  });
  assert.deepEqual(
    inPrint,
    { works: true, skills: true, about: true, contact: true, button: true, controls: true },
    'Printing shows the work, the skills, the whole about text, a dark contact and button, and no pause button',
  );
}
