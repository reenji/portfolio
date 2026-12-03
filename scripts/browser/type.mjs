import assert from 'node:assert/strict';

// The Victorian type stack: Crimson Pro for reading, Cormorant Garamond for the name and the
// headings, Cinzel for small capitals (the top bar, labels and numerals).
export default async function type({ base, open, desktop }) {
  const page = await open(desktop);
  for (const path of ['/', '/projetos/jarvis/', '/en/']) {
    await page.goto(base + path);
    const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    assert.match(family, /^"?Crimson Pro"?,/, `${path} body text is in Crimson Pro`);
  }

  const familyOf = (target, selector) => target.evaluate((css) => getComputedStyle(document.querySelector(css)).fontFamily, selector);
  await page.goto(`${base}/`);
  for (const selector of ['.masthead-name', '.chapter-title', '.work-title']) assert.match(await familyOf(page, selector), /^"?Cormorant Garamond"?,/, `${selector} is in Cormorant Garamond`);
  for (const selector of ['.topbar-name', '.overline', '.chapter-title .numeral', '.craft h3']) assert.match(await familyOf(page, selector), /^"?Cinzel"?,/, `${selector} is in Cinzel`);
  // The fonts really load, from the site itself.
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...new Set([...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replace(/"/g, '')))].sort();
  });
  assert.deepEqual(loaded, ['Cinzel', 'Cormorant Garamond', 'Crimson Pro'], 'The three families load');
  await page.goto(`${base}/projetos/jarvis/`);
  assert.match(await familyOf(page, '.case-title'), /^"?Cormorant Garamond"?,/, 'The project title is in Cormorant Garamond');
  assert.match(await familyOf(page, '.case-section h2'), /^"?Cinzel"?,/, 'Project section headings are in Cinzel');

  // 18 px for reading on a desk, 17 px on phones.
  const size = (target) => target.evaluate(() => getComputedStyle(document.body).fontSize);
  assert.equal(await size(page), '18px', 'Body text is 18 px on a desk');
  const phone = await open({ viewport: { width: 390, height: 844 } });
  await phone.goto(`${base}/`);
  assert.equal(await size(phone), '17px', 'Body text is 17 px on phones');

  // Every figure keeps its width: the commit counter and the ledger.
  await page.goto(`${base}/`);
  for (const selector of ['[data-count]', '.ledger dd']) {
    assert.match(await page.evaluate((css) => getComputedStyle(document.querySelector(css)).fontVariantNumeric, selector), /tabular-nums/, `${selector} uses tabular numbers`);
  }
}
