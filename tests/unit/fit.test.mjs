import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitBucket } from '../../src/lib/fit.js';

// The hero was drawn for "reenji": six letters. Anything that fits that stays as drawn.
test('a short name keeps the size the hero was drawn for', () => {
  assert.equal(fitBucket('reenji', 6), undefined);
  assert.equal(fitBucket('Renji', 6), undefined);
});

test('a longer name gets the bucket of its longest word, capitals counting wider', () => {
  // "Vasconcelos": 10 lower-case letters and a capital, 11.2 units.
  assert.equal(fitBucket('Maximiliano Vasconcelos', 6), '12');
  assert.equal(fitBucket('Marcelo', 6), '8');
});

test('a hyphen ends a stretch, since the title can wrap after it', () => {
  // "Albuquerque-" is the longest stretch: 12.2 units.
  assert.equal(fitBucket('Ana Albuquerque-Lins', 6), '14');
  assert.equal(fitBucket('OLHOS-DE-DEUS', 10), undefined);
});

test('a word longer than every bucket gets the last one', () => {
  assert.equal(fitBucket('Wolfeschlegelsteinhausenbergerdorff', 6), '24');
});
