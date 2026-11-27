import assert from 'node:assert/strict';

// A 390 px phone: no sideways scroll on any page, and a menu that opens and closes.
export default async function phone({ base, open, overflowPast, slugs }) {
  const page = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  // The check has to be able to fail: a 600 px block must count as overflow.
  await page.goto(`${base}/`);
  await page.evaluate(() => {
    const block = document.createElement('div');
    block.style.width = '600px';
    block.style.height = '10px';
    document.body.append(block);
  });
  assert.ok(await overflowPast(page, 390) > 0, 'The overflow check catches a 600 px block');
  for (const route of ['/', ...slugs.map((slug) => `/projetos/${slug}/`), '/en/']) {
    await page.goto(base + route);
    const overflow = await overflowPast(page, 390);
    assert.ok(overflow <= 0, `${route} fits a 390 px screen (${overflow}px too wide)`);
  }
  await page.goto(`${base}/`);
  const toggle = page.locator('[data-menu-toggle]');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false', 'The menu starts closed');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true', 'The button opens the menu');
  assert.ok(await page.locator('#menu a[href="#contato"]').isVisible(), 'The open menu shows its links');
  await page.keyboard.press('Escape');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false', 'Escape closes the menu');
}
