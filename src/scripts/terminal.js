import { complete, parseCommand } from '../lib/commands.js';
import { setTheme } from './theme.js';

// The terminal on the home page. Every answer is already in the HTML, as a section; without this
// script they all show, one after the other. On the desk (900 px and wider) the session starts
// with a few answers and the others wait for their command, typed at the prompt or picked
// elsewhere on the desk.

const DESK = '(min-width: 900px)';
const REDUCE = '(prefers-reduced-motion: reduce)';
// The command line types itself in at this pace, and never takes longer than TYPE_MAX.
const TYPE_STEP = 35;
const TYPE_MAX = 600;

// The answers the desk starts with, in this order.
const START = ['whoami', 'fetch', 'links'];

export function setupTerminal() {
  const terminal = document.querySelector('#terminal');
  const transcript = terminal?.querySelector('.transcript');
  if (!transcript) return;
  const sections = [...transcript.querySelectorAll(':scope > .cmd')];
  const byId = new Map(sections.map((section) => [section.dataset.cmd, section]));
  const slugs = sections.map(({ dataset }) => dataset.cmd).filter((id) => id.startsWith('cat-')).map((id) => id.slice(4));
  const form = terminal.querySelector('[data-prompt]');
  const input = form?.querySelector('#prompt-input');

  // Puts the transcript in its starting state: on the desk the start answers, in order; on a phone
  // every answer but the cats, in the order of the page.
  const reset = () => {
    const desk = matchMedia(DESK).matches;
    // On a phone the projects lead to their own pages, so only the cat answers wait.
    for (const section of sections) section.hidden = desk ? !START.includes(section.dataset.cmd) : section.dataset.cmd.startsWith('cat-');
    const order = desk ? [...START.map((id) => byId.get(id)), ...sections.filter((section) => !START.includes(section.dataset.cmd))] : sections;
    transcript.append(...order.filter(Boolean));
  };
  // The answers the wheel holds, in its order: whoami, one per project, stack and links.
  const wheel = ['whoami', ...slugs.map((slug) => `cat-${slug}`), 'stack', 'links'];
  // Where each answer lives, like a shell's working directory.
  const pathOf = (id) => {
    if (id.startsWith('cat-')) return `~/projetos/${id.slice(4)}`;
    return { projetos: '~/projetos', stack: '~/stack', links: '~/links' }[id] ?? '~';
  };

  // Shows an answer at the end of the transcript, its command line in view, and tells the rest of
  // the desk (desk:shown) which one it is, its path and its place on the wheel.
  // On a phone the session is the page: the answer stays in its place and the page scrolls to it.
  const show = (section) => {
    section.hidden = false;
    if (matchMedia(DESK).matches) transcript.append(section);
    section.scrollIntoView({ block: 'start' });
    const id = section.dataset.cmd;
    const index = wheel.indexOf(id);
    const position = index < 0 ? null : { index: index + 1, total: wheel.length };
    document.dispatchEvent(new CustomEvent('desk:shown', { detail: { id, path: pathOf(id), position } }));
  };

  // Types the command line in before the answer shows. The whole text is in the page all along;
  // only how much of it is drawn grows (--typed, in characters, read by terminal.css).
  const typing = new WeakMap();
  // Tells the rest of the desk (status bar, face) when the terminal types and when it is idle.
  const announce = (state) => document.dispatchEvent(new CustomEvent('terminal:state', { detail: { state } }));
  const type = (section) => {
    const line = section.querySelector('.cmd-input');
    const length = line.textContent.length;
    const duration = Math.min(TYPE_MAX, length * TYPE_STEP);
    cancelAnimationFrame(typing.get(section));
    section.classList.add('is-typing');
    announce('typing');
    const start = performance.now();
    const frame = (now) => {
      const typed = Math.min(length, Math.ceil(((now - start) / duration) * length));
      line.style.setProperty('--typed', String(typed));
      if (typed < length) {
        typing.set(section, requestAnimationFrame(frame));
        return;
      }
      section.classList.remove('is-typing');
      line.style.removeProperty('--typed');
      announce('idle');
    };
    typing.set(section, requestAnimationFrame(frame));
  };

  // The answer each command shows: its section, or none for the commands that act instead.
  const answerFor = ({ id, arg }) => byId.get(id === 'cat' ? `cat-${arg}` : id);

  // Tells screen readers what a command did, through one polite live region that starts empty (a
  // region added already filled is often not read).
  const announcer = form?.querySelector('[data-announce]');
  const say = (text) => {
    if (announcer) announcer.textContent = text;
  };

  // Prints a command that did not run: its line, as typed, and an error under it with help one
  // click away. Built from text nodes: what was typed is never read as HTML.
  const prompt = transcript.querySelector('.cmd-prompt')?.textContent ?? '';
  // The error lines in the page's language, from the prompt (data-error-*). {word} is what was
  // typed wrong; {help} becomes a link that runs help.
  const templates = { unknown: form?.dataset.errorUnknown ?? '', 'missing-arg': form?.dataset.errorMissing ?? '', 'bad-arg': form?.dataset.errorBad ?? '' };
  const printError = (text, { error, word }) => {
    const block = document.createElement('div');
    block.className = 'cmd-echo';
    const line = document.createElement('p');
    line.className = 'cmd-line';
    const promptText = document.createElement('span');
    promptText.className = 'cmd-prompt';
    promptText.textContent = prompt;
    const typed = document.createElement('code');
    typed.className = 'cmd-input';
    typed.textContent = text.trim();
    line.append(promptText, ' ', typed);
    const message = document.createElement('p');
    message.className = 'cmd-error';
    templates[error].split(/(\{word\}|\{help\})/).forEach((part) => {
      if (part === '{word}') message.append(word);
      else if (part === '{help}') {
        const help = document.createElement('a');
        help.href = '#cmd-help';
        help.dataset.run = 'help';
        const code = document.createElement('code');
        code.textContent = 'help';
        help.append(code);
        message.append(help);
      } else if (part) message.append(part);
    });
    block.append(line, message);
    transcript.append(block);
    say(message.textContent);
    block.scrollIntoView({ block: 'end' });
  };

  // The commands that act instead of showing an answer.
  const actions = {
    clear: () => {
      sections.forEach((section) => { section.hidden = true; });
      transcript.querySelectorAll('.cmd-echo').forEach((block) => block.remove());
    },
    tema: (theme) => setTheme(theme),
    // The same link as the top bar's language choice, so the choice is remembered the same way.
    lang: (locale) => document.querySelector(`[data-topbar] [data-lang="${locale}"]`)?.click(),
  };

  // Runs one command, typed or picked: its answer moves to the end of the transcript.
  const run = (text) => {
    const command = parseCommand(text, slugs);
    if (command.id in actions) {
      actions[command.id](command.arg);
      return;
    }
    if ('error' in command) {
      printError(text, command);
      return;
    }
    const section = answerFor(command);
    if (!section) return;
    // stack's flags show one part of it; a bare stack shows both.
    if (command.id === 'stack') section.querySelectorAll('[data-part]').forEach((part) => { part.hidden = Boolean(command.arg) && part.dataset.part !== command.arg; });
    show(section);
    say((form?.dataset.shown ?? '').replace('{command}', text.trim()));
    if (matchMedia(REDUCE).matches) announce('idle');
    else type(section);
  };

  // The block cursor stands on the caret's column (--col, read by terminal.css).
  const cursor = form?.querySelector('.prompt-cursor');
  const placeCursor = () => cursor?.style.setProperty('--col', String(input.selectionStart ?? input.value.length));
  for (const type of ['input', 'keyup', 'click', 'select', 'focus']) input?.addEventListener(type, placeCursor);

  // What was typed, oldest first; place is where up and down are in it (its length: the new line).
  const history = [];
  let place = 0;

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value;
    input.value = '';
    placeCursor();
    if (!text.trim()) return;
    history.push(text);
    place = history.length;
    run(text);
  });

  // What every completion starts with: the most Tab can fill in.
  const shared = (lines) => lines.reduce((common, line) => {
    let length = 0;
    while (length < common.length && common[length] === line[length]) length += 1;
    return common.slice(0, length);
  });

  input?.addEventListener('keydown', (event) => {
    // Tab completes a command, or a project after cat, as far as the completions agree. When it
    // has nothing to add, Tab moves the focus on as usual, so the field never traps the keyboard.
    if (event.key === 'Tab' && !event.shiftKey) {
      const lines = complete(input.value, slugs);
      const completed = lines.length ? shared(lines) : '';
      if (completed.length <= input.value.trimStart().length) return;
      event.preventDefault();
      input.value = completed;
      placeCursor();
      return;
    }
    // Up and down walk the history, as in a shell; past the newest the line is empty again.
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    if (!history.length) return;
    event.preventDefault();
    place = Math.max(0, Math.min(history.length, place + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[place] ?? '';
    placeCursor();
  });

  // Links that run a command (help's, the one in an error) run it instead of jumping to its anchor,
  // which is where they lead without this script.
  transcript.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-run]');
    if (!link) return;
    event.preventDefault();
    run(link.dataset.run);
  });
  // : focuses the prompt, as in an editor. Like every character shortcut it works only with the
  // focus inside the desk, and never while typing in a field (WCAG 2.1.4).
  const desk = terminal.closest('[data-desk]');
  document.addEventListener('keydown', (event) => {
    if (event.key !== ':' || event.ctrlKey || event.metaKey || event.altKey || !input) return;
    const active = document.activeElement;
    if (!desk?.contains(active) || active.matches('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    input.focus();
  });
  // The rest of the desk (the wheel, the keyboard) runs commands through desk:run.
  document.addEventListener('desk:run', (event) => {
    if (typeof event.detail?.input === 'string') run(event.detail.input);
  });

  reset();
  // Crossing 900 px starts over in the other layout's starting state.
  matchMedia(DESK).addEventListener('change', reset);
  // A link to an answer, shared or from a project page, shows it.
  // A malformed escape in the hash is ignored, not thrown: the rest of the page script must run.
  let hash = location.hash;
  try {
    hash = decodeURIComponent(hash);
  } catch {}
  const linked = byId.get(hash.replace(/^#cmd-/, ''));
  if (linked) show(linked);
}
