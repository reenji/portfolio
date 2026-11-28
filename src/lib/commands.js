// The terminal's command interpreter. It reads what the visitor typed and says which command it
// is, in Portuguese or English, or why it is not one. It knows nothing about the page: the
// terminal decides what each command shows.
//
// parseCommand(input, slugs) → { id, arg? } | { error: 'unknown' | 'missing-arg' | 'bad-arg', word }
// complete(prefix, slugs) → string[]

export const COMMANDS = [];

export function parseCommand(input, slugs) {
  return { error: 'unknown', word: input };
}

export function complete(prefix, slugs) {
  return [];
}
