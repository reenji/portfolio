import assert from 'node:assert/strict';

const areas = (rows) => rows.map((row) => `"${row}"`).join(' ');
const layout = (page) => page.evaluate(() => {
  const desk = document.querySelector('main#conteudo.desk[data-desk]');
  if (!desk) return null;
  const style = getComputedStyle(desk);
  const terminal = document.querySelector('#terminal').getBoundingClientRect();
  return { areas: style.gridTemplateAreas, height: desk.getBoundingClientRect().height, view: { width: innerWidth, height: innerHeight }, terminal: terminal.toJSON(), area: getComputedStyle(document.querySelector('#terminal')).gridArea };
});

// The home is a desk: a grid of named areas, with the terminal in the middle.
export default async function desk({ base, open, site, desktop }) {
  // From 1200 px: one screen, the wheel on the left, the panel over the terminal, the face on
  // the right, the status bar and the drawn keyboard and mouse below.
  const wide = await open(desktop);
  for (const path of ['/', '/en/']) {
    await wide.goto(base + path);
    const grid = await layout(wide);
    assert.ok(grid, `${path} is a desk (main#conteudo.desk[data-desk])`);
    assert.equal(grid.areas, areas(['topbar topbar topbar', 'wheel panel face', 'wheel terminal face', 'status status status', 'hud hud hud']), `${path} desk has its areas at 1440 px`);
    assert.equal(grid.area, 'terminal', `${path} terminal sits in its area`);
    assert.equal(Math.round(grid.height), grid.view.height, `${path} desk is one screen tall at 1440 px`);
    assert.ok(grid.terminal.left > 0 && grid.terminal.right < grid.view.width && Math.abs((grid.terminal.left + grid.terminal.right) / 2 - grid.view.width / 2) < grid.view.width * 0.1, `${path} terminal is in the middle at 1440 px`);
  }

  // From 900 to 1199 px the face column goes (the face moves into the panel); still one screen.
  const medium = await open({ viewport: { width: 1024, height: 768 } });
  await medium.goto(`${base}/`);
  const mid = await layout(medium);
  assert.equal(mid.areas, areas(['topbar topbar', 'wheel panel', 'wheel terminal', 'status status', 'hud hud']), 'The desk drops the face column at 1024 px');
  assert.equal(Math.round(mid.height), mid.view.height, 'The desk is one screen tall at 1024 px');

  // Below 900 px the desk is one scrolling session: top bar, face and iris, the terminal, the
  // status bar last. No wheel and no drawn keyboard; the page scrolls, not the terminal.
  const phone = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await phone.goto(`${base}/`);
  const column = await layout(phone);
  assert.equal(column.areas, areas(['topbar', 'face', 'panel', 'terminal', 'status']), 'The desk is one column at 390 px');
  assert.ok(column.height > column.view.height, 'The desk scrolls with the page at 390 px');
  assert.equal(await phone.evaluate(() => getComputedStyle(document.querySelector('#terminal')).overflowY), 'visible', 'The terminal does not scroll inside at 390 px');

  // At 1440 px the terminal scrolls inside its area, and the keyboard can reach and scroll it.
  await wide.goto(`${base}/`);
  const region = await wide.evaluate(() => {
    const terminal = document.querySelector('#terminal');
    return { role: terminal.getAttribute('role'), tabindex: terminal.getAttribute('tabindex'), labelledby: terminal.getAttribute('aria-labelledby'), title: document.getElementById(terminal.getAttribute('aria-labelledby'))?.id ?? null, overflow: terminal.scrollHeight > terminal.clientHeight };
  });
  assert.deepEqual(region, { role: 'region', tabindex: '0', labelledby: 'terminal-title', title: 'terminal-title', overflow: true }, 'The terminal is a labelled, focusable region that scrolls inside');
  await wide.focus('#terminal');
  await wide.keyboard.press('PageDown');
  await wide.waitForFunction(() => document.querySelector('#terminal').scrollTop > 0, null, { timeout: 2000 }).catch(() => assert.fail('PageDown scrolls the focused terminal'));
  assert.equal(await wide.evaluate(() => scrollY), 0, 'The page itself does not scroll at 1440 px');

  // The terminal and the panel are named in the page's language.
  for (const [path, lang] of [['/', 'pt-BR'], ['/en/', 'en']]) {
    await wide.goto(base + path);
    assert.equal(await wide.locator('#terminal-title').textContent(), site.locales[lang].desk.terminal, `${lang} terminal is named`);
    assert.equal(await wide.getAttribute('section.panel', 'aria-labelledby'), 'panel-title', `${lang} panel points to its name`);
    assert.equal(await wide.locator('#panel-title').textContent(), site.locales[lang].desk.panel, `${lang} panel is named`);
  }

  // The panel sits over the terminal and holds the commit iris with its caption.
  for (const [label, target] of [['1440', wide], ['390', phone]]) {
    await target.goto(`${base}/`);
    const panel = await target.evaluate(() => {
      const section = document.querySelector('section.panel[data-region="panel"]');
      if (!section) return null;
      return { area: getComputedStyle(section).gridArea, iris: !!section.querySelector('[data-iris]'), caption: !!section.querySelector('.eye-caption [data-count]'), bottom: section.getBoundingClientRect().bottom, terminal: document.querySelector('#terminal').getBoundingClientRect().top };
    });
    assert.ok(panel, `The home has a panel at ${label} px`);
    assert.deepEqual([panel.area, panel.iris, panel.caption], ['panel', true, true], `The panel holds the iris and its caption at ${label} px`);
    assert.ok(panel.bottom <= panel.terminal + 1, `The panel is above the terminal at ${label} px`);
  }

  // The panel leaves the screen to the terminal: at most a third of the height on the desk, and
  // inside the 16 px gutter on a phone.
  for (const [label, target] of [['1440', wide], ['1024', medium], ['390', phone]]) {
    await target.goto(`${base}/`);
    const box = await target.evaluate(() => {
      const eye = document.querySelector('.panel [data-iris]').getBoundingClientRect();
      const panel = document.querySelector('.panel').getBoundingClientRect();
      return { panel: panel.height, left: eye.left, right: innerWidth - eye.right, height: innerHeight };
    });
    if (label !== '390') assert.ok(box.panel <= box.height / 3, `The panel takes at most a third of the screen at ${label} px (${Math.round(box.panel)} of ${box.height})`);
    else assert.ok(box.left >= 16 && box.right >= 16, `The iris keeps the 16 px gutter at ${label} px`);
  }

  // One screen means one screen: nothing in the terminal (a hidden label included) may stretch the
  // page past the window.
  for (const [label, target] of [['1440', wide], ['1024', medium]]) {
    await target.goto(`${base}/`);
    const page = await target.evaluate(() => ({ height: document.documentElement.scrollHeight, view: innerHeight }));
    assert.ok(page.height <= page.view, `The desk page does not scroll at ${label} px (${page.height} of ${page.view})`);
  }

  // The face: its own column right of the terminal from 1200 px, at the right end of the panel's
  // row from 900 to 1199 px, and smaller above the panel on a phone. It never covers the iris.
  const place = (target) => target.evaluate(() => {
    const box = (selector) => document.querySelector(selector).getBoundingClientRect().toJSON();
    return { face: box('.face-stage'), terminal: box('#terminal'), panel: box('.panel'), iris: box('.panel [data-iris]'), caption: box('.eye-caption'), view: innerWidth };
  });
  const edges = await open({ viewport: { width: 900, height: 700 } });
  const wideEdge = await open({ viewport: { width: 1199, height: 800 } });
  for (const [label, target] of [['1440', wide], ['1024', medium], ['900', edges], ['1199', wideEdge], ['390', phone]]) {
    await target.goto(`${base}/`);
    const { face, terminal, panel, iris, caption, view } = await place(target);
    const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    assert.ok(face.width > 0 && face.right <= view && !overlaps(face, iris) && !overlaps(face, caption), `The face shows without covering the iris or its caption at ${label} px`);
    if (label === '1440') assert.ok(face.left >= terminal.right - 1, 'The face has its own column right of the terminal at 1440 px');
    if (['1024', '900', '1199'].includes(label)) assert.ok(face.top >= panel.top - 1 && face.bottom <= panel.bottom + 1 && face.left > iris.right, `The face sits in the panel row, right of the iris, at ${label} px`);
    if (label === '390') assert.ok(face.bottom <= panel.top + 1 && face.width <= 260, 'The face is smaller, above the panel, on a phone');
  }
}
