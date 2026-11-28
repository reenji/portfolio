import assert from 'node:assert/strict';
import { test } from 'node:test';
import { complete, parseCommand } from '../../src/lib/commands.js';

const slugs = ['jarvis', 'argus', 'rokid'];
const parse = (input) => parseCommand(input, slugs);

test('help and ajuda ask for the command list', () => {
  assert.deepEqual(parse('help'), { id: 'help' });
  assert.deepEqual(parse('ajuda'), { id: 'help' });
});

test('whoami and sobre ask who the owner is', () => {
  assert.deepEqual(parse('whoami'), { id: 'whoami' });
  assert.deepEqual(parse('sobre'), { id: 'whoami' });
});

test('fetch shows the numbers, whatever name follows it', () => {
  assert.deepEqual(parse('fetch'), { id: 'fetch' });
  assert.deepEqual(parse('fetch reenji'), { id: 'fetch' });
  assert.deepEqual(parse('fetch qualquer-coisa'), { id: 'fetch' });
});

test('the project listing has four spellings', () => {
  for (const input of ['ls projetos/', 'ls projetos', 'projetos', 'projects']) assert.deepEqual(parse(input), { id: 'projetos' }, input);
});

test('ls needs a folder it knows', () => {
  assert.deepEqual(parse('ls'), { error: 'missing-arg', word: 'ls' });
  assert.deepEqual(parse('ls fotos/'), { error: 'bad-arg', word: 'fotos/' });
});
