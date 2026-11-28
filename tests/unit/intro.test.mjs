import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INTRO_STEPS, introTotal } from '../../src/lib/intro.js';

test('the opening runs editor, command, face, eye, iris and desk, in that order', () => {
  assert.deepEqual(INTRO_STEPS.map(({ id }) => id), ['editor', 'command', 'face', 'eye', 'iris', 'desk']);
});

test('each step starts when the one before it ends, and the whole opening lasts 4 s or less', () => {
  INTRO_STEPS.forEach((step, index) => {
    const before = INTRO_STEPS[index - 1];
    assert.equal(step.at, before ? before.at + before.duration : 0, `${step.id} starts when the step before it ends`);
    assert.ok(step.duration > 0, `${step.id} lasts some time`);
  });
  const last = INTRO_STEPS.at(-1);
  assert.equal(introTotal(), last.at + last.duration);
  assert.ok(introTotal() <= 4000, `The opening lasts ${introTotal()} ms`);
});
