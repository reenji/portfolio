import assert from 'node:assert/strict';

// Unknown routes get the 404 page, in English under /en/.
export default async function notFound({ base, open, desktop, site }) {
  const page = await open(desktop);
  const missing = await page.goto(`${base}/rota-inexistente/`);
  assert.equal(missing.status(), 404, 'Unknown routes answer 404');
  assert.equal(await page.locator('[data-not-found]').count(), 1, 'Unknown routes show the custom 404 page');
  await page.goto(`${base}/en/rota-inexistente/`);
  assert.equal((await page.textContent('h1')).trim(), site.locales.en.notFound.title, 'English unknown routes show the English 404 copy');
  assert.equal(await page.getAttribute('html', 'lang'), 'en', 'The English 404 page declares English');
}
