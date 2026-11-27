import assert from 'node:assert/strict';

// Each home page declares its language, and choosing English is remembered for the locale
// middleware.
export default async function language({ base, open, desktop }) {
  const page = await open(desktop);
  for (const [path, lang] of [['/', 'pt-BR'], ['/en/', 'en']]) {
    await page.goto(base + path);
    assert.equal(await page.getAttribute('html', 'lang'), lang, `${path} renders in ${lang}`);
  }

  await page.goto(`${base}/`);
  await Promise.all([page.waitForURL(`${base}/en/`), page.click('[data-lang="en"]')]);
  const cookie = (await page.context().cookies()).find(({ name }) => name === 'site-locale');
  assert.equal(cookie?.value, 'en', 'The language choice is saved in site-locale');
}
