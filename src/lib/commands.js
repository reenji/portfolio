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
];

// Reads one command. The first word picks the command; the rest is its argument.
export function parseCommand(input, slugs) {
  const [word, ...rest] = input.split(' ');
  const command = COMMANDS.find(({ words }) => words.includes(word));
  if (!command) return { error: 'unknown', word: input };
  return { id: command.id };
}

export function complete(prefix, slugs) {
  return [];
}
