import assert from 'node:assert/strict';

// With reduced motion, or without JavaScript, the whole transcript is there at once: every answer
// opaque, the name still, the about text in the page's ink.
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
      // Lit text is the page's own ink, whatever the theme.
      const pageInk = getComputedStyle(document.body).color;
      const name = document.querySelector('.whoami-name');
      return {
        answers: document.querySelectorAll('#terminal .cmd').length > 0 && [...document.querySelectorAll('#terminal .cmd')].every(opaque),
        name: Boolean(name) && opaque(name) && getComputedStyle(name).transform === 'none',
        projects: [...document.querySelectorAll('#cmd-projetos .ls-row')].every(opaque),
        about: Boolean(document.querySelector('.whoami-about')) && getComputedStyle(document.querySelector('.whoami-about')).color === pageInk,
      };
    });
    assert.deepEqual(shown, { answers: true, name: true, projects: true, about: true }, `With ${label} every answer, the name, the projects and the about text show at once`);
  }
}
