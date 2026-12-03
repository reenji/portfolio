import assert from 'node:assert/strict';

// With reduced motion, or without JavaScript, the whole broadsheet is there at once: every
// chapter and plate opaque, the name still, the about text in the page's ink.
export default async function still({ base, open, desktop }) {
  for (const [label, options] of [['reduced motion', { reducedMotion: 'reduce' }], ['no JavaScript', { javaScriptEnabled: false }]]) {
    const page = await open({ ...desktop, ...options });
    await page.goto(`${base}/`);
    const shown = await page.evaluate(() => {
      const opaque = (element) => {
        for (let node = element; node instanceof Element; node = node.parentElement) {
          if (Number(getComputedStyle(node).opacity) < 1) return false;
        }
        return true;
      };
      const name = document.querySelector('.masthead-name');
      const chapters = [...document.querySelectorAll('.chapter')];
      return {
        chapters: chapters.length === 5 && chapters.every((chapter) => [...chapter.querySelectorAll('[data-reveal]')].every(opaque)),
        name: Boolean(name) && opaque(name) && getComputedStyle(name).transform === 'none',
        works: [...document.querySelectorAll('.work')].every(opaque),
        about: getComputedStyle(document.querySelector('.about-intro')).color === getComputedStyle(document.body).color,
      };
    });
    assert.deepEqual(shown, { chapters: true, name: true, works: true, about: true }, `With ${label} every chapter, the name, the works and the about text show at once`);
  }
}
