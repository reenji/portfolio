import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import sharp from 'sharp';
import { buildFace } from '../../scripts/build-face.mjs';

// Test images are made here, in a temporary folder; the owner's photo is never read by the tests.
const folder = mkdtempSync(join(tmpdir(), 'face-test-'));
after(() => rmSync(folder, { recursive: true, force: true }));
const whole = { left: 0, top: 0, width: 1, height: 1 };
const plain = async (name, width, height, grey) => {
  const file = join(folder, name);
  await sharp({ create: { width, height, channels: 3, background: { r: grey, g: grey, b: grey } } }).png().toFile(file);
  return file;
};

test('buildFace reads an image and writes its points as JSON', async () => {
  const input = await plain('grey.png', 40, 40, 200);
  const json = join(folder, 'grey.json');
  const result = await buildFace({ input, json, svg: join(folder, 'grey.svg'), crop: whole, step: 4, threshold: 0 });
  const face = JSON.parse(readFileSync(json, 'utf8'));
  assert.equal(result.points, 100);
  assert.equal(face.points.length, 100);
  assert.deepEqual(face.points[0], [0.05, 0.05, 7]);
});
