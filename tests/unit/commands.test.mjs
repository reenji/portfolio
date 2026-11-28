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

test('cat opens a project by its slug or by its file', () => {
  assert.deepEqual(parse('cat jarvis'), { id: 'cat', arg: 'jarvis' });
  assert.deepEqual(parse('cat projetos/rokid.md'), { id: 'cat', arg: 'rokid' });
});

test('cat reports a project it does not have, and asks for one when none is given', () => {
  assert.deepEqual(parse('cat netflix'), { error: 'bad-arg', word: 'netflix' });
  assert.deepEqual(parse('cat projetos/netflix.md'), { error: 'bad-arg', word: 'projetos/netflix.md' });
  assert.deepEqual(parse('cat'), { error: 'missing-arg', word: 'cat' });
});

test('stack shows everything, or one group by its flag in either language', () => {
  assert.deepEqual(parse('stack'), { id: 'stack' });
  assert.deepEqual(parse('stack --linguagens'), { id: 'stack', arg: 'languages' });
  assert.deepEqual(parse('stack --languages'), { id: 'stack', arg: 'languages' });
  assert.deepEqual(parse('stack --ferramentas'), { id: 'stack', arg: 'tools' });
  assert.deepEqual(parse('stack --tools'), { id: 'stack', arg: 'tools' });
  assert.deepEqual(parse('stack --tudo'), { error: 'bad-arg', word: '--tudo' });
});

test('the links listing has four spellings', () => {
  for (const input of ['ls links/', 'links', 'contato', 'contact']) assert.deepEqual(parse(input), { id: 'links' }, input);
});

test('the theme command takes light or dark in either language, with or without a colon', () => {
  for (const input of ['tema claro', 'theme light', ':tema claro', ':theme light']) assert.deepEqual(parse(input), { id: 'tema', arg: 'claro' }, input);
  for (const input of ['tema escuro', 'theme dark', ':tema escuro', ':theme dark']) assert.deepEqual(parse(input), { id: 'tema', arg: 'escuro' }, input);
});

test('the theme command asks for a theme and reports one it does not have', () => {
  assert.deepEqual(parse('tema'), { error: 'missing-arg', word: 'tema' });
  assert.deepEqual(parse(':theme'), { error: 'missing-arg', word: 'theme' });
  assert.deepEqual(parse('tema azul'), { error: 'bad-arg', word: 'azul' });
});

test('lang switches to English or Portuguese, named by the site locale', () => {
  assert.deepEqual(parse('lang en'), { id: 'lang', arg: 'en' });
  assert.deepEqual(parse('lang pt'), { id: 'lang', arg: 'pt-BR' });
});

test('lang reports any other language, and asks for one when none is given', () => {
  assert.deepEqual(parse('lang fr'), { error: 'bad-arg', word: 'fr' });
  assert.deepEqual(parse('lang'), { error: 'missing-arg', word: 'lang' });
});

test('clear and limpar empty the terminal', () => {
  assert.deepEqual(parse('clear'), { id: 'clear' });
  assert.deepEqual(parse('limpar'), { id: 'clear' });
});

test('an unknown command is reported with the word typed', () => {
  assert.deepEqual(parse('sudo rm -rf /'), { error: 'unknown', word: 'sudo' });
  assert.deepEqual(parse('vim'), { error: 'unknown', word: 'vim' });
});

test('capitals and extra spaces do not matter', () => {
  assert.deepEqual(parse('  HELP  '), { id: 'help' });
  assert.deepEqual(parse('Cat   Jarvis'), { id: 'cat', arg: 'jarvis' });
  assert.deepEqual(parse('\tTEMA\tClaro '), { id: 'tema', arg: 'claro' });
  assert.deepEqual(parse('LS  Projetos/'), { id: 'projetos' });
  assert.deepEqual(parse(' :Theme Dark'), { id: 'tema', arg: 'escuro' });
});

test('a prefix completes to the command words it starts, in both languages', () => {
  assert.deepEqual(complete('he', slugs), ['help']);
  assert.deepEqual(complete('c', slugs), ['cat', 'clear', 'contact', 'contato']);
  assert.deepEqual(complete('TE', slugs), ['tema']);
  assert.deepEqual(complete('xyz', slugs), []);
});

test('after cat, a prefix completes to the project slugs and files it starts', () => {
  assert.deepEqual(complete('cat j', slugs), ['cat jarvis']);
  assert.deepEqual(complete('cat ', slugs), ['cat argus', 'cat jarvis', 'cat rokid']);
  assert.deepEqual(complete('Cat  R', slugs), ['cat rokid']);
  assert.deepEqual(complete('cat projetos/a', slugs), ['cat projetos/argus.md']);
  assert.deepEqual(complete('cat x', slugs), []);
});
