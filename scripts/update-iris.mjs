// Saves the repository's history to src/data/iris.json. The build reads git directly when it
// can; this copy is what it uses where the history is missing (shallow clones, the Docker image).
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readGitHistory } from '../src/lib/iris.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const target = new URL('../src/data/iris.json', import.meta.url);
const history = readGitHistory(root);

if (!history) {
  console.warn('No full git history here (no git, not a repository, or a shallow clone): src/data/iris.json was left as it is.');
} else {
  // One commit per line keeps the diff readable when the snapshot grows.
  const lines = history.map(({ date, sizes }) => `    ${JSON.stringify({ d: date, s: sizes })}`);
  writeFileSync(target, `{\n  "commits": [\n${lines.join(',\n')}\n  ]\n}\n`);
  const changes = history.reduce((total, { sizes }) => total + sizes.length, 0);
  console.log(`src/data/iris.json: ${history.length} commits, ${changes} file changes, ${history[0].date} to ${history.at(-1).date}.`);
}
