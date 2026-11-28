import assert from 'node:assert/strict';

// The top bar holds the name (a link to the home of the page's language), GitHub, the language
// choice and the theme button, in one row that fits the screen at 1440, 390 and 320 px.
export default async function topbar({ base, open, site, desktop }) {
  const widths = [['1440', desktop], ['390', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }], ['320', { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true }]];
  for (const [label, options] of widths) {
    const page = await open(options);
    for (const [path, home] of [['/', '/'], ['/en/', '/en/'], ['/projetos/jarvis/', '/'], ['/en/projetos/jarvis/', '/en/']]) {
      await page.goto(base + path);
      const bar = page.locator('header.topbar[data-topbar]');
      assert.equal(await bar.count(), 1, `${path} has one top bar at ${label} px`);
      assert.equal(await bar.locator('a.topbar-name').getAttribute('href'), home, `${path} name links to its home at ${label} px`);
      assert.equal(await bar.locator('a.topbar-name [translate="no"]').textContent(), site.person.name, `${path} top bar shows the name`);
      assert.equal(await bar.locator('a.topbar-github').getAttribute('href'), site.person.github, `${path} top bar links to GitHub`);
      assert.equal(await bar.locator('.lang a').count(), 2, `${path} top bar offers both languages`);
      assert.equal(await bar.locator('[data-theme-toggle]').count(), 1, `${path} top bar has the theme button`);
      const boxes = await bar.evaluate((header) => {
        const items = [...header.querySelectorAll('.topbar-name, .topbar-github, .lang a, [data-theme-toggle]')];
        return { width: innerWidth, bar: header.getBoundingClientRect().toJSON(), items: items.map((item) => item.getBoundingClientRect().toJSON()) };
      });
      for (const box of boxes.items) {
        assert.ok(box.width > 0 && box.left >= 0 && box.right <= boxes.width, `${path} top bar items are visible on a ${label} px screen`);
        assert.ok(box.top >= boxes.bar.top && box.bottom <= boxes.bar.bottom, `${path} top bar items sit in one row at ${label} px`);
      }
      // On touch screens every control is a 44 px target, the bar keeps one row and a 16 px gutter.
      if (options.hasTouch) {
        for (const box of boxes.items) assert.ok(box.height >= 44 && box.width >= 32, `${path} top bar controls are big enough to tap at ${label} px (${box.width}x${box.height})`);
        assert.ok(boxes.items[0].left >= 16 && boxes.width - boxes.items.at(-1).right >= 8, `${path} top bar keeps its gutter at ${label} px`);
      }
      assert.ok(boxes.bar.height <= 64, `${path} top bar stays one row tall at ${label} px (${boxes.bar.height}px)`);
    }
  }

  // Screen readers hear what each control does, in the page's language, after its visible text.
  const reader = await open(desktop);
  for (const [path, lang] of [['/', 'pt-BR'], ['/en/', 'en']]) {
    const ui = site.locales[lang].topbar;
    await reader.goto(base + path);
    assert.equal(await reader.getAttribute('.topbar-tools', 'aria-label'), ui.label, `${lang} top bar tools are named`);
    assert.equal(await reader.locator('.topbar-name [translate="no"]').textContent(), site.person.name, `${lang} name link shows the name`);
    assert.equal(await reader.locator('.topbar-name .sr-only').textContent(), ui.home, `${lang} name link says it leads home`);
    assert.equal(await reader.locator('.topbar-github .sr-only').textContent(), ui.github, `${lang} GitHub link says where it leads`);
  }

  // The skip link is the first stop of the keyboard: it shows over the top bar, in inverse video.
  const keys = await open(desktop);
  await keys.goto(`${base}/`);
  await keys.keyboard.press('Tab');
  await keys.waitForTimeout(400); // the link slides in
  const skip = await keys.evaluate(() => {
    const link = document.activeElement;
    const box = link.getBoundingClientRect();
    const style = getComputedStyle(link);
    const onTop = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return { className: link.className, top: box.top, bottom: box.bottom, onTop: link.contains(onTop), background: style.backgroundColor, color: style.color, radius: style.borderRadius, family: style.fontFamily };
  });
  assert.equal(skip.className, 'skip-link', 'Tab reaches the skip link first');
  assert.ok(skip.top >= 0 && skip.bottom <= 48 && skip.onTop, `The focused skip link shows over the top bar (${skip.top}-${skip.bottom})`);
  assert.deepEqual([skip.background, skip.color, skip.radius], ['rgb(234, 234, 234)', 'rgb(0, 0, 0)', '0px'], 'The skip link is in inverse video, square like the terminal');
  assert.match(skip.family, /^"?Geist Mono"?,/, 'The skip link is in mono');
}
