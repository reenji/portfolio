import assert from 'node:assert/strict';

// The terminal reads in Geist Mono: body text on the home, a project page and the English home.
export default async function type({ base, open, desktop }) {
  const page = await open(desktop);
  for (const path of ['/', '/projetos/jarvis/', '/en/']) {
    await page.goto(base + path);
    const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    assert.match(family, /^"?Geist Mono"?,/, `${path} body text is in Geist Mono`);
  }

  // Geist Sans is kept for the name and the project titles; every other heading is mono.
  const familyOf = (target, selector) => target.evaluate((css) => getComputedStyle(document.querySelector(css)).fontFamily, selector);
  await page.goto(`${base}/`);
  for (const selector of ['.topbar-name', '.name', '.whoami-name', '.work-title']) assert.match(await familyOf(page, selector), /^"?Geist"?,/, `${selector} is in Geist Sans`);
  assert.match(await familyOf(page, '.h2'), /^"?Geist Mono"?,/, 'Section headings are in Geist Mono');
  await page.goto(`${base}/projetos/jarvis/`);
  assert.match(await familyOf(page, '.case-title'), /^"?Geist"?,/, 'The project title is in Geist Sans');
  assert.match(await familyOf(page, '.case-section h2'), /^"?Geist Mono"?,/, 'Project section headings are in Geist Mono');

  // 15 px on the desk, 14 px below 900 px wide, where the desk becomes a scrolling session.
  const size = (target) => target.evaluate(() => getComputedStyle(document.body).fontSize);
  assert.equal(await size(page), '15px', 'Body text is 15 px on the desk');
  const phone = await open({ viewport: { width: 390, height: 844 } });
  await phone.goto(`${base}/`);
  assert.equal(await size(phone), '14px', 'Body text is 14 px on phones');

  // The type scale: --t-1 to --t-6 are 13, 15, 18, 24, 40 and 72 px.
  const scale = await page.evaluate(() => [1, 2, 3, 4, 5, 6].map((step) => getComputedStyle(document.documentElement).getPropertyValue(`--t-${step}`).trim()));
  assert.deepEqual(scale, ['13px', '15px', '18px', '24px', '40px', '72px'], 'The type scale has six steps');

  // Every number on the page keeps its width while it counts: the commit counter, the project
  // years and the history dates.
  await page.goto(`${base}/`);
  for (const selector of ['[data-count]', '.work-meta']) {
    assert.equal(await page.evaluate((css) => getComputedStyle(document.querySelector(css)).fontVariantNumeric, selector), 'tabular-nums', `${selector} uses tabular numbers`);
  }
}
