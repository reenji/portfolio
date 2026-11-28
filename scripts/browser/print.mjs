import assert from 'node:assert/strict';

// Printing, or saving as PDF, gives the whole transcript: the terminal area stops scrolling inside
// and grows to its content, every answer prints, dark on white, and the top bar is left out.
// Browsers leave dark backgrounds out of print by default, so nothing may rely on one.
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
    const ink = (element) => Boolean(element) && getComputedStyle(element).color === 'rgb(23, 23, 23)';
    const terminal = document.querySelector('#terminal');
    return {
      whole: getComputedStyle(terminal).overflowY === 'visible' && terminal.scrollHeight <= terminal.clientHeight + 1,
      // On the desk some answers wait for their command; paper gets them all.
      answers: [...document.querySelectorAll('#terminal .cmd')].every((section) => opaque(section) && section.getBoundingClientRect().height > 0),
      dark: ink(document.querySelector('.whoami-name')) && ink(document.querySelector('.whoami-about')) && ink(document.querySelector('.cmd-input')) && ink(document.querySelector('#cmd-links a')),
      paper: getComputedStyle(document.body).backgroundColor === 'rgb(250, 250, 248)' || getComputedStyle(document.body).backgroundColor === 'rgb(255, 255, 255)',
      topbar: getComputedStyle(document.querySelector('[data-topbar]')).display === 'none',
    };
  });
  assert.deepEqual(
    inPrint,
    { whole: true, answers: true, dark: true, paper: true, topbar: true },
    'Printing shows the whole transcript, dark on white, without the top bar',
  );
}
