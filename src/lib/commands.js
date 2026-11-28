// The terminal's command interpreter. It reads what the visitor typed and says which command it
// is, in Portuguese or English, or why it is not one. It knows nothing about the page: the
// terminal decides what each command shows.
//
// parseCommand(input, slugs) → { id, arg? } | { error: 'unknown' | 'missing-arg' | 'bad-arg', word }
// complete(prefix, slugs) → string[]

// Each command, with the words that start it in both languages.
export const COMMANDS = [
  { id: 'help', words: ['help', 'ajuda'] },
  { id: 'whoami', words: ['whoami', 'sobre'] },
  // Like neofetch: a name after it changes nothing.
  { id: 'fetch', words: ['fetch'] },
  { id: 'projetos', words: ['projetos', 'projects'] },
];

// ls lists a folder; each folder is the same as the command of the same name.
const FOLDERS = { projetos: 'projetos' };

// Reads the argument of the commands that take one. Returns the result, or undefined to take the
// command as it is.
const ARGUMENTS = {
  ls(arg) {
    const id = FOLDERS[arg.replace(/\/$/, '')];
    return id ? { id } : { error: 'bad-arg', word: arg };
  },
};
const NEEDS_ARGUMENT = new Set(['ls']);

// Reads one command. The first word picks the command; the rest is its argument.
export function parseCommand(input, slugs) {
  const [word, ...rest] = input.split(' ');
  const arg = rest.join(' ');
  if (word in ARGUMENTS) {
    if (!arg) return NEEDS_ARGUMENT.has(word) ? { error: 'missing-arg', word } : { id: word };
    return ARGUMENTS[word](arg, slugs);
  }
  const command = COMMANDS.find(({ words }) => words.includes(word));
  if (!command) return { error: 'unknown', word: input };
  return { id: command.id };
}

export function complete(prefix, slugs) {
  return [];
}
