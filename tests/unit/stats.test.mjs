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
