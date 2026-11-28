import assert from 'node:assert/strict';

// The terminal reads in Geist Mono: body text on the home, a project page and the English home.
export default async function type({ base, open, desktop }) {
  const page = await open(desktop);
  for (const path of ['/', '/projetos/jarvis/', '/en/']) {
    await page.goto(base + path);
    const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    assert.match(family, /^"?Geist Mono"?,/, `${path} body text is in Geist Mono`);
  }
}
