// The commit iris: one stroke per file changed in a commit, in date order, clockwise from the
// top. A bigger change draws a longer stroke and a later commit a darker one. Plain JavaScript
// with no Astro imports, so the build and `node --test` use the same code.
import { execFileSync } from 'node:child_process';

export const IRIS_GEOMETRY = {
  cx: 600,
  cy: 360,
  outer: 262,
  pupil: 88,
  // The eyelids: the iris is clipped to this almond, so its top and bottom hide under the lids.
  lids: 'M60 360C330 60 870 60 1140 360C870 660 330 660 60 360Z',
  // Just the eye, without the empty space above and below the lids.
  viewBox: '0 110 1200 500',
};

const TONES = 24;
const WIDTHS = [0.8, 1.15, 1.6];
// Git counts no lines for a binary file; it is drawn as a mid-sized change.
const BINARY_SIZE = 40;

/** @typedef {{ date: string, sizes: number[] }} Commit */

/**
 * Reads `git log --no-merges --reverse --numstat --format=@%ad --date=short`.
 * @param {string} text
 * @returns {Commit[]}
 */
export function parseGitLog(text) {
  const commits = [];
  for (const line of text.split('\n')) {
    if (line.startsWith('@')) {
      commits.push({ date: line.slice(1).trim(), sizes: [] });
      continue;
    }
    if (!line.trim() || !commits.length) continue;
    const [added, removed] = line.split('\t');
    const size = added === '-' ? BINARY_SIZE : Number(added) + Number(removed);
    commits.at(-1).sizes.push(Math.max(1, size));
  }
  return commits.filter(({ sizes }) => sizes.length);
}

/**
 * The repository's history, or null when git, the repository or its full history is missing.
 * @param {string} cwd
 * @returns {Commit[] | null}
 */
export function readGitHistory(cwd) {
  const git = (...args) =>
    execFileSync('git', ['-C', cwd, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 64 * 1024 * 1024,
    });
  try {
    if (git('rev-parse', '--is-shallow-repository').trim() !== 'false') return null;
    const history = parseGitLog(git('log', '--no-merges', '--reverse', '--numstat', '--format=@%ad', '--date=short'));
    return history.length ? history : null;
  } catch {
    return null;
  }
}

/**
 * Git history when available, otherwise the snapshot saved in src/data/iris.json.
 * @param {string} cwd
 * @param {{ commits: { d: string, s: number[] }[] }} snapshot
 * @returns {Commit[]}
 */
export function loadHistory(cwd, snapshot) {
  return readGitHistory(cwd) ?? snapshot.commits.map(({ d, s }) => ({ date: d, sizes: s }));
}

// Seeded generator: the same history always draws the same iris.
function random(seed) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * @param {Commit[]} history
 * @returns {{ paths: { tone: number, width: number, opacity: number, d: string }[], commits: number, changes: number, first: string | null, last: string | null }}
 */
export function buildIris(history) {
  const changes = history.flatMap((commit, index) =>
    commit.sizes.map((size, file) => ({ size, commit: index, seed: (index + 1) * 7919 + (file + 1) * 104729 })));
  if (!changes.length) return { paths: [], commits: 0, changes: 0, first: null, last: null };

  const { cx, cy, outer, pupil } = IRIS_GEOMETRY;
  const sorted = changes.map(({ size }) => size).sort((a, b) => a - b);
  // Scaled to the 97th percentile, so one huge commit does not flatten every other stroke.
  const reference = sorted[Math.floor(sorted.length * 0.97)] || 1;
  const slot = (Math.PI * 2) / changes.length;
  const groups = new Map();

  changes.forEach((change, position) => {
    const next = random(change.seed);
    const angle = -Math.PI / 2 + slot * (position + 0.5) + (next() - 0.5) * slot * 0.6;
    const strength = Math.min(1, Math.log1p(change.size) / Math.log1p(reference));
    const start = pupil + 5 + next() * 9;
    const end = start + 26 + (outer - 8 - start - 26) * strength ** 0.7;
    const tone = history.length > 1 ? Math.min(TONES - 1, Math.floor((change.commit / (history.length - 1)) * TONES)) : TONES - 1;
    const width = strength < 0.34 ? 0 : strength < 0.67 ? 1 : 2;
    const point = (r) => `${(cx + r * Math.cos(angle)).toFixed(1)} ${(cy + r * Math.sin(angle)).toFixed(1)}`;
    const key = tone * WIDTHS.length + width;
    groups.set(key, `${groups.get(key) ?? ''}M${point(start)}L${point(end)}`);
  });

  const paths = [...groups.entries()]
    .sort(([a], [b]) => a - b)
    .map(([key, d]) => {
      const tone = Math.floor(key / WIDTHS.length);
      return { tone, width: WIDTHS[key % WIDTHS.length], opacity: Number((0.22 + (0.72 * tone) / (TONES - 1)).toFixed(2)), d };
    });

  return { paths, commits: history.length, changes: changes.length, first: history[0].date, last: history.at(-1).date };
}
