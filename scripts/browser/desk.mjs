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
export default async function desk({ base, open, desktop }) {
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
}
