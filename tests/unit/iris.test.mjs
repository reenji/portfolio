import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { buildIris, loadHistory, parseGitLog, readGitHistory } from '../../src/lib/iris.js';

// The geometry the approved prototype uses: centre (600, 360), pupil 88, outer edge 262.
const CX = 600;
const CY = 360;
const PUPIL = 88;
const OUTER = 262;

// Output of `git log --no-merges --reverse --numstat --format=@%ad --date=short`.
const LOG = [
  '@2026-10-02',
  '',
  '1\t2\tsrc/a.js',
  '-\t-\tpublic/image.png',
  '@2026-10-02',
  '@2026-10-03',
  '',
  '5\t2\tREADME.md',
  '',
].join('\n');

const HISTORY = [
  { date: '2026-10-02', sizes: [3, 40] },
  { date: '2026-10-05', sizes: [1] },
  { date: '2026-10-09', sizes: [120, 8] },
];

// [x1, y1, x2, y2] for every stroke, in drawing order.
function strokes(paths) {
  return paths.flatMap(({ d }) =>
    [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)/g)].map((match) => match.slice(1).map(Number)));
}
const radius = ([x, y]) => Math.hypot(x - CX, y - CY);

const temporary = [];
function tempDir() {
  const dir = mkdtempSync(join(tmpdir(), 'iris-'));
  temporary.push(dir);
  return dir;
}
after(() => temporary.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function git(cwd, ...args) {
  return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}
function repositoryWithTwoCommits() {
  const dir = tempDir();
  git(dir, 'init', '-q');
  git(dir, 'config', 'user.email', 'test@example.com');
  git(dir, 'config', 'user.name', 'Test');
  git(dir, 'config', 'commit.gpgsign', 'false');
  writeFileSync(join(dir, 'a.txt'), 'one\ntwo\n');
  git(dir, 'add', 'a.txt');
  git(dir, 'commit', '-q', '-m', 'first', '--date', '2026-10-02T12:00:00');
  writeFileSync(join(dir, 'a.txt'), 'one\n');
  writeFileSync(join(dir, 'b.txt'), 'three\n');
  git(dir, 'add', 'a.txt', 'b.txt');
  git(dir, 'commit', '-q', '-m', 'second', '--date', '2026-10-04T12:00:00');
  return dir;
}

test('parseGitLog sums added and removed lines, counts a binary file as 40 and skips commits without files', () => {
  assert.deepEqual(parseGitLog(LOG), [
    { date: '2026-10-02', sizes: [3, 40] },
    { date: '2026-10-03', sizes: [7] },
  ]);
});

test('buildIris draws one stroke per changed file and reports the history it drew', () => {
  const iris = buildIris(HISTORY);
  assert.equal(strokes(iris.paths).length, 5);
  assert.equal(iris.commits, 3);
  assert.equal(iris.changes, 5);
  assert.equal(iris.first, '2026-10-02');
  assert.equal(iris.last, '2026-10-09');
});

test('every stroke stays between the pupil and the outer edge of the iris', () => {
  for (const [x1, y1, x2, y2] of strokes(buildIris(HISTORY).paths)) {
    for (const point of [[x1, y1], [x2, y2]]) {
      const r = radius(point);
      assert.ok(r >= PUPIL && r <= OUTER, `point at radius ${r.toFixed(1)} is outside ${PUPIL}..${OUTER}`);
    }
  }
});

test('the history runs clockwise from the top: the first change sits top right and the last one top left', () => {
  // Eight one-file commits of the same size: each lands in its own tone group, one stroke per group.
  const history = Array.from({ length: 8 }, (_, day) => ({ date: `2026-10-${String(day + 1).padStart(2, '0')}`, sizes: [10] }));
  const byTone = [...buildIris(history).paths].sort((a, b) => a.tone - b.tone);
  assert.equal(byTone.length, 8);
  const [firstX, firstY] = strokes([byTone[0]])[0];
  const [lastX, lastY] = strokes([byTone.at(-1)])[0];
  assert.ok(firstX > CX && firstY < CY, `first change at (${firstX}, ${firstY}) is not top right`);
  assert.ok(lastX < CX && lastY < CY, `last change at (${lastX}, ${lastY}) is not top left`);
});

test('a bigger change draws a longer stroke', () => {
  const [small, big] = strokes(buildIris([{ date: '2026-10-02', sizes: [1, 500] }]).paths)
    .map(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1))
    .sort((a, b) => a - b);
  assert.ok(big > small * 1.5, `the 500-line stroke (${big.toFixed(1)}) is not clearly longer than the 1-line one (${small.toFixed(1)})`);
});

test('later commits are drawn darker than earlier ones', () => {
  const paths = buildIris([{ date: '2026-10-02', sizes: [5] }, { date: '2026-11-20', sizes: [5] }]).paths;
  const earlier = paths.find(({ tone }) => tone === Math.min(...paths.map((p) => p.tone)));
  const later = paths.find(({ tone }) => tone === Math.max(...paths.map((p) => p.tone)));
  assert.ok(later.opacity > earlier.opacity, `later opacity ${later.opacity} is not above earlier ${earlier.opacity}`);
});

test('the same history always draws the same iris', () => {
  assert.deepEqual(buildIris(HISTORY).paths.map(({ d }) => d), buildIris(HISTORY).paths.map(({ d }) => d));
});

test('an empty history draws nothing', () => {
  assert.deepEqual(buildIris([]), { paths: [], commits: 0, changes: 0, first: null, last: null });
});

test('readGitHistory reads the commits and changed files of a repository', () => {
  assert.deepEqual(readGitHistory(repositoryWithTwoCommits()), [
    { date: '2026-10-02', sizes: [2] },
    { date: '2026-10-04', sizes: [1, 1] },
  ]);
});

test('readGitHistory gives up outside a repository and on a shallow clone', () => {
  assert.equal(readGitHistory(tempDir()), null);
  const shallow = join(tempDir(), 'clone');
  execFileSync('git', ['clone', '-q', '--depth', '1', `file://${repositoryWithTwoCommits()}`, shallow], { stdio: 'ignore' });
  assert.equal(readGitHistory(shallow), null);
});

test('loadHistory falls back to the saved snapshot when git history is not available', () => {
  assert.deepEqual(loadHistory(tempDir(), { commits: [{ d: '2026-10-02', s: [3, 40] }] }), [{ date: '2026-10-02', sizes: [3, 40] }]);
});
