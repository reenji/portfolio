// The terminal's command interpreter. It reads what the visitor typed and says which command it
// is, in Portuguese or English, or why it is not one. It knows nothing about the page: the
// terminal decides what each command shows.
//
// parseCommand(input, slugs) → { id, arg? } | { error: 'unknown' | 'missing-arg' | 'bad-arg', word }
// complete(prefix, slugs) → string[]

// ls lists a folder; each folder is the same as the command of the same name.
const FOLDERS = { projetos: 'projetos', links: 'links' };
// stack shows one group with a flag, in either language.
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

// Reads one command. The first word picks the command; the rest is its argument.
export function parseCommand(input, slugs) {
  const [word, ...rest] = input.split(' ');
  const text = rest.join(' ');
  const command = COMMANDS.find(({ words }) => words.includes(word));
  if (!command) return { error: 'unknown', word: input };
  if (!text) return command.needsArg ? { error: 'missing-arg', word } : { id: command.id };
  return command.arg ? command.arg(text, slugs) : { id: command.id };
}

export function complete(prefix, slugs) {
  return [];
}
