import assert from 'node:assert/strict';

// With reduced motion, or without JavaScript, everything is there at once.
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
      const ink = (element) => getComputedStyle(element).color === 'rgb(23, 23, 23)';
      const words = [...document.querySelectorAll('.about-text .w')];
      return {
        name: opaque(document.querySelector('.name')) && [...document.querySelectorAll('.name .ch')].every((ch) => getComputedStyle(ch).transform === 'none'),
        intro: opaque(document.querySelector('.intro')),
        works: [...document.querySelectorAll('.work')].every(opaque),
        about: words.length ? words.every(ink) : ink(document.querySelector('.about-text')),
      };
    });
    assert.deepEqual(shown, { name: true, intro: true, works: true, about: true }, `With ${label} the name, the work and the about text show at once`);
  }
}
