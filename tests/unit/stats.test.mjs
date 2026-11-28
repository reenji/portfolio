import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchStats } from '../../src/lib/stats.js';

const iris = { commits: 457, changes: 1203, first: '2026-10-02', last: '2026-11-28', paths: [] };

test('fetchStats takes commits, changes and the first and last dates from the iris', () => {
  const stats = fetchStats(iris, []);
  assert.equal(stats.commits, 457);
  assert.equal(stats.changes, 1203);
  assert.equal(stats.first, '2026-10-02');
  assert.equal(stats.last, '2026-11-28');
});

test('fetchStats counts the projects and their published versions', () => {
  const projects = [
    { data: { history: [{ date: '2026-11-20', version: 'v0.3.2' }, { date: '2026-11-01', version: 'v0.3.0' }, { date: '2026-10-07', text: 'Começou' }] } },
    { data: { history: [{ date: '2026-11-10', version: 'v1.0.0', text: 'Lançado' }] } },
    { data: { history: [] } },
  ];
  const stats = fetchStats(iris, projects);
  assert.equal(stats.projects, 3);
  // A history entry without a version is a note, not a release.
  assert.equal(stats.releases, 3);
  assert.deepEqual(fetchStats(iris, []), { ...fetchStats(iris, []), projects: 0, releases: 0 });
});
