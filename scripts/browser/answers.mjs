import assert from 'node:assert/strict';

// How the terminal's answers are laid out, at 1440 and 390 px.
export default async function answers({ base, open, desktop }) {
  const widths = [['1440', desktop], ['390', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]];
  for (const [label, options] of widths) {
    const page = await open(options);
    await page.goto(`${base}/`);
    // On the desk some answers wait for their command; measure them all.
    await page.evaluate(() => document.querySelectorAll('#terminal .cmd[hidden]').forEach((section) => { section.hidden = false; }));
    // fetch: keys in one column, values in the next, every value starting at the same x.
    const fetch = await page.evaluate(() => [...document.querySelectorAll('#cmd-fetch .fetch-row')].map((row) => ({ key: row.querySelector('dt').getBoundingClientRect().toJSON(), value: row.querySelector('dd').getBoundingClientRect().toJSON() })));
    assert.equal(new Set(fetch.map(({ value }) => Math.round(value.left))).size, 1, `fetch values line up at ${label} px`);
    assert.ok(fetch.every(({ key, value }) => value.left > key.left && Math.abs(value.top - key.top) < 2), `fetch keys and values share a row at ${label} px`);
    // cat: the project facts line up the same way, one column of values per project.
    const facts = await page.evaluate(() => [...document.querySelectorAll('section[data-cmd^="cat-"] .cat-facts')].map((list) => [...list.querySelectorAll('.cat-fact')].map((row) => {
      const key = row.querySelector('dt').getBoundingClientRect();
      const value = row.querySelector('dd').getBoundingClientRect();
      return { left: Math.round(value.left), row: value.left > key.right && Math.abs(value.top - key.top) < 2 };
    })));
    assert.ok(facts.length > 0 && facts.every((rows) => new Set(rows.map(({ left }) => left)).size === 1 && rows.every(({ row }) => row)), `cat facts line up as keys and values at ${label} px`);
    // stack: the tool groups side by side in columns on the desk, and never wider than the column.
    const groups = await page.evaluate(() => [...document.querySelectorAll('#cmd-stack [data-part="tools"] .stack-group')].map((group) => group.getBoundingClientRect().toJSON()));
    const columns = new Set(groups.map(({ left }) => Math.round(left))).size;
    if (label === '1440') assert.ok(columns >= 3, `stack shows its groups in columns at ${label} px (${columns})`);
    assert.ok(groups.every(({ right }) => right <= (label === '1440' ? 1440 : 390)), `stack groups fit the screen at ${label} px`);
    // ls links/: the contacts in one row that wraps, each link with a dotted underline.
    const links = await page.evaluate(() => {
      const list = getComputedStyle(document.querySelector('#cmd-links .links'));
      return { display: list.display, wrap: list.flexWrap, bullets: list.listStyleType, dotted: [...document.querySelectorAll('#cmd-links a')].every((link) => getComputedStyle(link).textDecorationStyle === 'dotted') };
    });
    assert.deepEqual(links, { display: 'flex', wrap: 'wrap', bullets: 'none', dotted: true }, `ls links/ is one row of dotted links at ${label} px`);
    // help: the command on the left, what it does on the right, every description on one column.
    const help = await page.evaluate(() => [...document.querySelectorAll('#cmd-help .help-row')].map((row) => {
      const command = row.querySelector('dt').getBoundingClientRect();
      const description = row.querySelector('dd').getBoundingClientRect();
      return { left: Math.round(description.left), row: description.left > command.left && Math.abs(description.top - command.top) < 2 };
    }));
    assert.ok(help.length === 10 && new Set(help.map(({ left }) => left)).size === 1 && help.every(({ row }) => row), `help is two columns at ${label} px`);
    // ls projetos/: the covers show only on phones, where there is no wheel to show them, and fit
    // the column there.
    const covers = await page.evaluate(() => [...document.querySelectorAll('#cmd-projetos .ls-cover')].map((image) => ({ shown: image.getBoundingClientRect().width > 0, right: image.getBoundingClientRect().right, column: image.closest('.ls').getBoundingClientRect().right })));
    assert.ok(covers.length > 0, 'The project listing has covers');
    if (label === '390') assert.ok(covers.every(({ shown, right, column }) => shown && right <= column + 0.5), 'The covers show inside the column on a phone');
    else assert.ok(covers.every(({ shown }) => !shown), 'The covers are hidden on the desk');
  }
}
