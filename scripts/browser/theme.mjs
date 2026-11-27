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
}
