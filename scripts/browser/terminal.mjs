import assert from 'node:assert/strict';

// The answers the terminal shows, in order.
const shown = (page) => page.evaluate(() => [...document.querySelectorAll('#terminal .cmd')].filter((section) => !section.hidden && section.getBoundingClientRect().height > 0).map((section) => section.dataset.cmd));

// Types a command at the prompt and presses Enter.
const run = async (page, input) => {
  await page.fill('#prompt-input', input);
  await page.press('#prompt-input', 'Enter');
};

// The terminal's prompt and what it runs.
export default async function terminal({ base, open, site, slugs, desktop }) {
  const page = await open(desktop);

  // A labelled prompt closes the terminal area, after the transcript.
  for (const [path, lang] of [['/', 'pt-BR'], ['/en/', 'en']]) {
    await page.goto(base + path);
    const prompt = await page.evaluate(() => {
      const form = document.querySelector('form.prompt[data-prompt]');
      const input = document.querySelector('input#prompt-input');
      const terminal = document.querySelector('#terminal');
      return {
        form: Boolean(form) && terminal.contains(form) && !form.nextElementSibling,
        afterTranscript: Boolean(form) && Boolean(form.compareDocumentPosition(terminal.querySelector('.transcript')) & Node.DOCUMENT_POSITION_PRECEDING),
        input: Boolean(input) && form?.contains(input),
        label: input?.labels?.[0]?.textContent.replace(/\s+/g, ' ').trim() ?? '',
      };
    });
    assert.deepEqual({ ...prompt, label: Boolean(prompt.label) }, { form: true, afterTranscript: true, input: true, label: true }, `${path} ends the terminal with a labelled prompt`);
    // The label says what the field is for, after the visible prompt; the placeholder suggests a
    // first command.
    const copy = site.locales[lang].terminal.prompt;
    assert.ok(prompt.label.endsWith(copy.label), `${lang} prompt label says what it is for`);
    assert.equal(await page.getAttribute('#prompt-input', 'placeholder'), copy.placeholder, `${lang} prompt suggests a first command`);
  }

  // A block cursor in place of the thin caret, one character wide, in ink; the field itself has no
  // box, so the prompt reads as a line of the terminal.
  await page.goto(`${base}/`);
  const look = await page.evaluate(() => {
    const input = getComputedStyle(document.querySelector('#prompt-input'));
    const cursor = document.querySelector('.prompt-cursor').getBoundingClientRect();
    const ch = document.querySelector('.prompt-cursor');
    return { caret: input.caretColor, border: input.borderTopStyle, background: input.backgroundColor, cursor: cursor.width > 6 && cursor.width < 12 && cursor.height > 12, fill: getComputedStyle(ch).backgroundColor === getComputedStyle(document.body).color };
  });
  assert.deepEqual(look, { caret: 'rgba(0, 0, 0, 0)', border: 'none', background: 'rgba(0, 0, 0, 0)', cursor: true, fill: true }, 'The prompt has a block cursor and no field box');
  // Without JavaScript nothing would run what is typed, so there is no prompt.
  const still = await open({ ...desktop, javaScriptEnabled: false });
  await still.goto(`${base}/`);
  assert.equal(await still.evaluate(() => getComputedStyle(document.querySelector('[data-prompt]')).display), 'none', 'Without JavaScript the prompt is hidden');

  // The cursor blinks, then stops after 5 s (a blink that never stops distracts).
  await page.goto(`${base}/`);
  assert.ok(await page.evaluate(() => document.querySelector('.prompt-cursor').getAnimations().some((animation) => animation.playState === 'running')), 'The cursor blinks at first');
  await page.waitForFunction(() => document.querySelector('.prompt-cursor').getAnimations().every((animation) => animation.playState !== 'running'), null, { timeout: 6500 })
    .catch(() => assert.fail('The cursor stops blinking after 5 s'));
  assert.ok(await page.evaluate(() => performance.now()) >= 4900, 'The cursor blinks for 5 s');

  // On the desk the session starts with whoami, fetch and ls links/; the other answers wait for
  // their command.
  await page.goto(`${base}/`);
  assert.deepEqual(await shown(page), ['whoami', 'fetch', 'links'], 'The desk starts with whoami, fetch and links');

  // A link to an answer (shared, or from a project page) shows that answer on load, last, in view.
  await page.goto('about:blank');
  await page.goto(`${base}/#cmd-cat-jarvis`);
  assert.deepEqual(await shown(page), ['whoami', 'fetch', 'links', 'cat-jarvis'], 'A link to cat jarvis shows it on load, after the start answers');
  assert.ok(await page.evaluate(() => {
    const area = document.querySelector('#terminal').getBoundingClientRect();
    const title = document.querySelector('#cmd-cat-jarvis-title').getBoundingClientRect();
    return title.top >= area.top - 1 && title.bottom <= area.bottom + 1;
  }), 'The linked answer is scrolled into view');

  // Enter runs what was typed: its answer moves to the end of the transcript, and the field
  // empties for the next command.
  await page.goto(`${base}/`);
  await run(page, 'stack');
  await page.waitForFunction(() => document.querySelector('#terminal .transcript > .cmd:last-of-type')?.dataset.cmd === 'stack' && !document.querySelector('#cmd-stack').hidden, null, { timeout: 3000 })
    .catch(() => assert.fail('Enter runs stack'));
  assert.equal(await page.inputValue('#prompt-input'), '', 'The field empties after a command');
  await run(page, 'sobre');
  await page.waitForFunction(() => document.querySelector('#terminal .transcript > .cmd:last-of-type')?.dataset.cmd === 'whoami', null, { timeout: 3000 })
    .catch(() => assert.fail('Enter runs sobre, moving whoami to the end'));
  assert.deepEqual(await shown(page), ['fetch', 'links', 'stack', 'whoami'], 'Each command moves its answer to the end');

  // The command line types itself in, under 0.6 s, before the answer shows. Its whole text is in
  // the page from the start, for screen readers and search; only what is drawn grows.
  await page.goto(`${base}/`);
  await run(page, `fetch ${site.person.name}`);
  const typing = await page.evaluate(() => {
    const section = document.querySelector('#cmd-fetch');
    return { typing: section.classList.contains('is-typing'), text: section.querySelector('.cmd-input').textContent, answer: getComputedStyle(section.querySelector('.fetch')).visibility, start: performance.now() };
  });
  assert.deepEqual({ ...typing, start: undefined }, { typing: true, text: `fetch ${site.person.name}`, answer: 'hidden', start: undefined }, 'The command line types itself in before the answer, with its whole text in the page');
  await page.waitForFunction(() => !document.querySelector('#cmd-fetch').classList.contains('is-typing') && getComputedStyle(document.querySelector('#cmd-fetch .fetch')).visibility === 'visible', null, { timeout: 2000 });
  const took = await page.evaluate((start) => performance.now() - start, typing.start);
  assert.ok(took <= 700, `The command line is typed in under 0.6 s (${Math.round(took)} ms)`);

  // With reduced motion nothing is typed: the answer shows at once.
  const calm = await open({ ...desktop, reducedMotion: 'reduce' });
  await calm.goto(`${base}/`);
  await run(calm, 'stack');
  assert.deepEqual(await calm.evaluate(() => {
    const section = document.querySelector('#cmd-stack');
    return { typing: section.classList.contains('is-typing'), shown: !section.hidden && getComputedStyle(section.querySelector('.stack-part')).visibility === 'visible' };
  }), { typing: false, shown: true }, 'With reduced motion the answer shows at once, untyped');

  // The rest of the desk follows the terminal through events: terminal:state says when it types
  // and when it is idle again (the status bar and the face read it).
  await page.goto(`${base}/`);
  await page.evaluate(() => {
    window.states = [];
    document.addEventListener('terminal:state', (event) => window.states.push(event.detail.state));
  });
  await run(page, 'stack');
  await page.waitForFunction(() => window.states.at(-1) === 'idle', null, { timeout: 2000 }).catch(() => {});
  assert.deepEqual(await page.evaluate(() => window.states), ['typing', 'idle'], 'A command makes the terminal type, then idle');

  // desk:shown says which answer is on screen: its id, a path like a shell's working directory,
  // and, for the answers the wheel holds, its place among them (the status bar shows [2/6]).
  await page.goto(`${base}/`);
  await page.evaluate(() => {
    window.shownEvents = [];
    document.addEventListener('desk:shown', (event) => window.shownEvents.push(event.detail));
  });
  await run(page, 'cat jarvis');
  await run(page, 'fetch');
  const total = slugs.length + 3; // whoami, one per project, stack and links
  assert.deepEqual(await page.evaluate(() => window.shownEvents), [
    { id: 'cat-jarvis', path: '~/projetos/jarvis', position: { index: 2, total } },
    { id: 'fetch', path: '~', position: null },
  ], 'desk:shown names the answer, its path and its place on the wheel');

  // Up and down walk back and forth through the commands typed, as in a shell.
  await page.goto(`${base}/`);
  await run(page, 'stack');
  await run(page, 'whoami');
  const walk = [];
  for (const key of ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown']) {
    await page.press('#prompt-input', key);
    walk.push(await page.inputValue('#prompt-input'));
  }
  assert.deepEqual(walk, ['whoami', 'stack', 'stack', 'whoami', ''], 'Up and down walk the prompt history');

  // Tab completes a command or, after cat, a project, and keeps the focus in the field. Where
  // several fit it completes what they share.
  await page.goto(`${base}/`);
  const tab = async (typed) => {
    await page.fill('#prompt-input', typed);
    await page.press('#prompt-input', 'Tab');
    return { value: await page.inputValue('#prompt-input'), focus: await page.evaluate(() => document.activeElement?.id) };
  };
  assert.deepEqual(await tab('he'), { value: 'help', focus: 'prompt-input' }, 'Tab completes a command');
  assert.deepEqual(await tab('cat j'), { value: 'cat jarvis', focus: 'prompt-input' }, 'Tab completes a project after cat');
  assert.deepEqual(await tab('cl'), { value: 'clear', focus: 'prompt-input' }, 'Tab completes a command among several that start alike');
  assert.deepEqual(await tab('co'), { value: 'conta', focus: 'prompt-input' }, 'Tab completes what several commands share');

  // clear empties the desk's transcript; the next command starts a fresh one.
  await page.goto(`${base}/`);
  await run(page, 'limpar');
  assert.deepEqual(await shown(page), [], 'clear empties the transcript');
  await run(page, 'whoami');
  await page.waitForFunction(() => !document.querySelector('#cmd-whoami').hidden);
  assert.deepEqual(await shown(page), ['whoami'], 'After clear the next answer starts a fresh transcript');

  // :tema and lang act on the page: the theme switches as the top bar's button would, and is
  // saved; the language switch goes to the same page in the other language.
  await page.goto(`${base}/`);
  await run(page, ':tema claro');
  assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.theme, localStorage.getItem('tema'), document.querySelector('[data-theme-toggle]').getAttribute('aria-pressed')]), ['claro', 'claro', 'true'], ':tema claro switches to the light theme and saves it');
  await run(page, 'theme dark');
  assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.theme ?? null, localStorage.getItem('tema')]), [null, 'escuro'], 'theme dark switches back and saves it');
  await Promise.all([page.waitForURL(`${base}/en/`, { timeout: 5000 }), run(page, 'lang en')]);
  assert.equal(await page.getAttribute('html', 'lang'), 'en', 'lang en goes to the English page');
  assert.ok((await page.context().cookies()).some(({ name, value }) => name === 'site-locale' && value === 'en'), 'lang en remembers the choice like the language links');

  // A command the terminal does not know prints its line and an error under it, last in the
  // transcript, with help one click away. So do a missing or wrong argument.
  await page.goto(`${base}/`);
  const error = async (typed) => {
    await run(page, typed);
    return page.evaluate(() => {
      const last = document.querySelector('#terminal .transcript').lastElementChild;
      const message = last.querySelector('.cmd-error');
      return { echo: last.querySelector('.cmd-input')?.textContent, message: message?.textContent ?? '', help: Boolean(message?.querySelector('a[data-run="help"][href="#cmd-help"]')) };
    });
  };
  const unknown = await error('sudo rm -rf /');
  assert.deepEqual([unknown.echo, unknown.message.includes('sudo'), unknown.help], ['sudo rm -rf /', true, true], 'An unknown command prints its line and an error that points to help');
  const missing = await error('cat');
  assert.deepEqual([missing.echo, missing.message.includes('cat'), missing.help], ['cat', true, true], 'A missing argument prints an error');
  const bad = await error('lang fr');
  assert.deepEqual([bad.echo, bad.message.includes('fr'), bad.help], ['lang fr', true, true], 'A wrong argument prints an error');

  // The errors speak the page's language.
  for (const [path, lang] of [['/', 'pt-BR'], ['/en/', 'en']]) {
    const copy = site.locales[lang].terminal.errors;
    await page.goto(base + path);
    const fill = (template, word) => template.replace('{word}', word).replace('{help}', 'help');
    assert.equal((await error('vim')).message, fill(copy.unknown, 'vim'), `${lang} unknown command error`);
    assert.equal((await error('cat')).message, fill(copy.missing, 'cat'), `${lang} missing argument error`);
    assert.equal((await error('tema azul')).message, fill(copy.bad, 'azul'), `${lang} wrong argument error`);
  }

  // help's links run their command, as if typed, and so does the help link in an error; the rest
  // of the desk runs commands through desk:run.
  await page.goto(`${base}/`);
  const last = () => page.evaluate(() => document.querySelector('#terminal .transcript').lastElementChild.dataset.cmd ?? null);
  await run(page, 'help');
  await page.click('#cmd-help a[data-run="stack"]');
  await page.waitForFunction(() => document.querySelector('#terminal .transcript').lastElementChild.dataset.cmd === 'stack', null, { timeout: 2000 }).catch(() => {});
  assert.equal(await last(), 'stack', 'A help link runs its command');
  assert.equal(new URL(page.url()).hash, '', 'Running from a help link does not jump to the anchor');
  await error('vim');
  await page.click('#terminal .transcript > :last-child .cmd-error a[data-run="help"]');
  assert.equal(await last(), 'help', 'The help link in an error runs help');
  await page.evaluate(() => document.dispatchEvent(new CustomEvent('desk:run', { detail: { input: 'sobre' } })));
  assert.equal(await last(), 'whoami', 'desk:run runs a command from elsewhere on the desk');

  // : focuses the prompt, as in an editor, but only with the focus inside the desk and never while
  // typing in a field (WCAG 2.1.4). From an empty prompt Tab leaves the terminal area.
  await page.goto(`${base}/`);
  const focused = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
  await page.keyboard.press(':');
  assert.notEqual(await focused(), 'prompt-input', ': does nothing with the focus outside the desk');
  await page.focus('#terminal');
  await page.keyboard.press(':');
  assert.deepEqual([await focused(), await page.inputValue('#prompt-input')], ['prompt-input', ''], ': focuses the prompt from the desk, without typing itself');
  await page.keyboard.type(':tema');
  assert.equal(await page.inputValue('#prompt-input'), ':tema', 'In the field : is just a character');
  await page.fill('#prompt-input', '');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.querySelector('#terminal').contains(document.activeElement)), false, 'Tab leaves the terminal area from an empty prompt');

  // On a phone the session is the page: every answer stays where it is, in the page's order, and
  // a command scrolls to its answer, clear of the top bar.
  const phone = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await phone.goto(`${base}/`);
  // The projects lead to their own pages there, so the cat answers wait for their command.
  const order = ['whoami', 'fetch', 'projetos', 'stack', 'links', 'help'];
  assert.deepEqual(await shown(phone), order, 'A phone shows every answer but the cats, in the order of the page');
  await run(phone, 'stack');
  await phone.waitForFunction(() => {
    const title = document.querySelector('#cmd-stack-title').getBoundingClientRect();
    return title.top >= 56 && title.top < innerHeight / 2;
  }, null, { timeout: 3000 }).catch(() => assert.fail('A command on a phone scrolls to its answer, clear of the top bar'));
  assert.deepEqual(await shown(phone), order, 'A command on a phone leaves the answers in order');

  // The block cursor stands on the caret: after the text typed, and back at the start on Home.
  await page.goto(`${base}/`);
  const cursorColumn = () => page.evaluate(() => {
    const input = document.querySelector('#prompt-input').getBoundingClientRect();
    const cursor = document.querySelector('.prompt-cursor').getBoundingClientRect();
    return Math.round((cursor.left - input.left) / cursor.width);
  });
  await page.focus('#prompt-input');
  await page.keyboard.type('whoami');
  assert.equal(await cursorColumn(), 6, 'The cursor follows the text typed');
  await page.keyboard.press('Home');
  assert.equal(await cursorColumn(), 0, 'The cursor follows the caret back to the start');
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await cursorColumn(), 5, 'The cursor follows the arrow keys');

  // The prompt shows when it has the focus: a ring in the trace colour (3:1 or more on both
  // themes) and the block cursor, which is not drawn while the focus is elsewhere.
  await page.goto(`${base}/`);
  const state = () => page.evaluate(() => {
    const prompt = getComputedStyle(document.querySelector('.prompt'));
    return { ring: prompt.outlineStyle !== 'none' ? prompt.outlineColor : 'none', cursor: getComputedStyle(document.querySelector('.prompt-cursor')).visibility };
  });
  assert.deepEqual(await state(), { ring: 'none', cursor: 'hidden' }, 'An unfocused prompt draws no cursor');
  await page.focus('#prompt-input');
  assert.deepEqual(await state(), { ring: 'rgb(133, 133, 133)', cursor: 'visible' }, 'A focused prompt has a visible ring and the cursor');

  // On the desk the prompt is always in sight inside the terminal area: on load, and after a long
  // answer has scrolled the transcript.
  for (const [label, options] of [['1440', desktop], ['1024', { viewport: { width: 1024, height: 768 } }]]) {
    const target = await open(options);
    await target.goto(`${base}/`);
    const inSight = () => target.evaluate(() => {
      const area = document.querySelector('#terminal').getBoundingClientRect();
      const prompt = document.querySelector('[data-prompt]').getBoundingClientRect();
      return prompt.top >= area.top && prompt.bottom <= area.bottom + 1;
    });
    assert.ok(await inSight(), `The prompt is in sight on load at ${label} px`);
    await run(target, `cat ${slugs[0]}`);
    await target.waitForTimeout(800);
    assert.ok(await inSight(), `The prompt stays in sight after a long answer at ${label} px`);
  }

  // Screen readers hear what a command did: one polite live region, empty on load, says which
  // answer was shown or reads the error.
  for (const [path, lang] of [['/', 'pt-BR'], ['/en/', 'en']]) {
    await page.goto(base + path);
    const said = () => page.evaluate(() => document.querySelector('[data-prompt] [data-announce][aria-live="polite"]')?.textContent ?? null);
    assert.equal(await said(), '', `${lang} the live region starts empty`);
    await run(page, 'stack');
    assert.equal(await said(), site.locales[lang].terminal.prompt.shown.replace('{command}', 'stack'), `${lang} running a command says its answer was shown`);
    await run(page, 'vim');
    assert.equal(await said(), site.locales[lang].terminal.errors.unknown.replace('{word}', 'vim').replace('{help}', 'help'), `${lang} an error is read out`);
  }

  // stack's flags show one part: --linguagens the languages, --ferramentas the other groups;
  // a bare stack shows both.
  await page.goto(`${base}/`);
  const parts = () => page.evaluate(() => [...document.querySelectorAll('#cmd-stack [data-part]')].filter((part) => !part.hidden).map((part) => part.dataset.part));
  await run(page, 'stack --linguagens');
  assert.deepEqual(await parts(), ['languages'], 'stack --linguagens shows only the languages');
  await run(page, 'stack --tools');
  assert.deepEqual(await parts(), ['tools'], 'stack --tools shows only the tool groups');
  await run(page, 'stack');
  assert.deepEqual(await parts(), ['languages', 'tools'], 'stack shows both parts');

  // A link with a broken escape is ignored, and the rest of the page script still runs.
  const broken = await open(desktop);
  const errors = [];
  broken.on('pageerror', (error) => errors.push(error.message));
  await broken.goto(`${base}/#cmd-%E0`);
  await broken.waitForFunction(() => document.documentElement.classList.contains('is-ready'), null, { timeout: 3000 }).catch(() => {});
  assert.deepEqual([errors, await broken.evaluate(() => document.documentElement.classList.contains('is-ready'))], [[], true], 'A malformed link breaks nothing');

  // A cat typed on a phone still shows its answer, in its place in the page.
  await run(phone, `cat ${slugs[0]}`);
  assert.deepEqual(await shown(phone), ['whoami', 'fetch', 'projetos', `cat-${slugs[0]}`, 'stack', 'links', 'help'], 'cat on a phone shows that project in its place');
}
