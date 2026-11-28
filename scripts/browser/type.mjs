import assert from 'node:assert/strict';

// The terminal reads in Geist Mono: body text on the home, a project page and the English home.
export default async function type({ base, open, desktop }) {
  const page = await open(desktop);
  for (const path of ['/', '/projetos/jarvis/', '/en/']) {
    await page.goto(base + path);
    const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    assert.match(family, /^"?Geist Mono"?,/, `${path} body text is in Geist Mono`);
  }

  // 15 px on the desk, 14 px below 900 px wide, where the desk becomes a scrolling session.
  const size = (target) => target.evaluate(() => getComputedStyle(document.body).fontSize);
  assert.equal(await size(page), '15px', 'Body text is 15 px on the desk');
  const phone = await open({ viewport: { width: 390, height: 844 } });
  await phone.goto(`${base}/`);
  assert.equal(await size(phone), '14px', 'Body text is 14 px on phones');
}
