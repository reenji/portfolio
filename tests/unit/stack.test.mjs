import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stackGroups } from '../../src/lib/stack.js';

const groups = [
  { id: 'linguagens', title: 'Linguagens', items: ['TypeScript', 'Python'] },
  { id: 'web', title: 'Web', items: ['Astro'] },
  { id: 'ia', title: 'IA', items: ['Gemini Live'] },
];

test('stackGroups splits the languages group from the others by id', () => {
  const { languages, tools } = stackGroups(groups);
  assert.deepEqual(languages, groups[0]);
  assert.deepEqual(tools, [groups[1], groups[2]]);
});

test('the split goes by id, not by title or position', () => {
  const { languages, tools } = stackGroups([groups[2], { ...groups[0], title: 'Languages' }]);
  assert.equal(languages.title, 'Languages');
  assert.deepEqual(tools, [groups[2]]);
  assert.deepEqual(stackGroups([groups[1]]), { languages: null, tools: [groups[1]] });
});
