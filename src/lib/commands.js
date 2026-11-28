// The terminal's command interpreter. It reads what the visitor typed and says which command it
// is, in Portuguese or English, or why it is not one. It knows nothing about the page: the
// terminal decides what each command shows.
//
// parseCommand(input, slugs) → { id, arg? } | { error: 'unknown' | 'missing-arg' | 'bad-arg', word }
// complete(prefix, slugs) → string[]

// ls lists a folder; each folder is the same as the command of the same name.
const FOLDERS = { projetos: 'projetos', links: 'links' };
// stack shows one group with a flag, in either language.
// The two themes, named in either language.
const THEMES = { claro: 'claro', light: 'claro', escuro: 'escuro', dark: 'escuro' };
// The site's two languages, as lang names them and as the site's locales do.
const LANGUAGES = { en: 'en', pt: 'pt-BR' };
const STACK_FLAGS = { '--linguagens': 'languages', '--languages': 'languages', '--ferramentas': 'tools', '--tools': 'tools' };

// Each command, with the words that start it in both languages. A command that takes an argument
// reads it in arg(text, slugs); one that needs it says so (needsArg).
export const COMMANDS = [
  { id: 'help', words: ['help', 'ajuda'] },
  { id: 'whoami', words: ['whoami', 'sobre'] },
  // Like neofetch: a name after it changes nothing.
  { id: 'fetch', words: ['fetch'], arg: () => ({ id: 'fetch' }) },
  { id: 'projetos', words: ['projetos', 'projects'] },
  {
    id: 'cat',
    words: ['cat'],
    needsArg: true,
    // "jarvis" or the file, "projetos/jarvis.md".
    arg(text, slugs) {
      const slug = text.replace(/^projetos\/(.+)\.md$/, '$1');
      return slugs.includes(slug) ? { id: 'cat', arg: slug } : { error: 'bad-arg', word: text };
    },
  },
  {
    id: 'stack',
    words: ['stack'],
    arg: (text) => (STACK_FLAGS[text] ? { id: 'stack', arg: STACK_FLAGS[text] } : { error: 'bad-arg', word: text }),
  },
  { id: 'links', words: ['links', 'contato', 'contact'] },
  { id: 'clear', words: ['clear', 'limpar'] },
  {
    id: 'tema',
    words: ['tema', 'theme'],
    needsArg: true,
    arg: (text) => (THEMES[text] ? { id: 'tema', arg: THEMES[text] } : { error: 'bad-arg', word: text }),
  },
  {
    id: 'lang',
    words: ['lang'],
    needsArg: true,
    arg: (text) => (LANGUAGES[text] ? { id: 'lang', arg: LANGUAGES[text] } : { error: 'bad-arg', word: text }),
  },
  {
    id: 'ls',
    words: ['ls'],
    needsArg: true,
    arg(text) {
      const id = FOLDERS[text.replace(/\/$/, '')];
      return id ? { id } : { error: 'bad-arg', word: text };
    },
  },
];

// Reads one command. The first word picks the command; the rest is its argument. Capitals and extra
// spaces do not matter, and a colon in front, as in an editor (":tema claro"), is ignored.
export function parseCommand(input, slugs) {
  const [word, ...rest] = input.trim().toLowerCase().replace(/^:/, '').split(/\s+/);
  const text = rest.join(' ');
  const command = COMMANDS.find(({ words }) => words.includes(word));
  if (!command) return { error: 'unknown', word };
  if (!text) return command.needsArg ? { error: 'missing-arg', word } : { id: command.id };
  return command.arg ? command.arg(text, slugs) : { id: command.id };
}

// Every word that starts a command, in alphabetical order, for Tab.
const WORDS = COMMANDS.flatMap(({ words }) => words).sort();

// Completes what was typed so far, for Tab: the command words that start with it, or after cat the
// projects, by slug or by file. Returns whole lines, so the prompt can put one in place of what
// was typed.
export function complete(prefix, slugs) {
  const typed = prefix.trimStart().toLowerCase().replace(/\s+/g, ' ');
  const afterCat = typed.match(/^cat (.*)$/);
  if (afterCat) {
    const [, partial] = afterCat;
    const names = partial.startsWith('projetos/') ? slugs.map((slug) => `projetos/${slug}.md`) : slugs;
    return [...names].sort().filter((name) => name.startsWith(partial)).map((name) => `cat ${name}`);
  }
  return WORDS.filter((word) => word.startsWith(typed));
}
