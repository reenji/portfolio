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

// A 40 × 40 image: grey on top, a white band on the bottom half.
const banded = async () => {
  const file = join(folder, 'banded.png');
  const band = await sharp({ create: { width: 40, height: 20, channels: 3, background: '#ffffff' } }).png().toBuffer();
  await sharp({ create: { width: 40, height: 40, channels: 3, background: { r: 150, g: 150, b: 150 } } }).composite([{ input: band, top: 20, left: 0 }]).png().toFile(file);
  return file;
};

test('the crop leaves the bottom of the image out', async () => {
  const input = await banded();
  const json = join(folder, 'crop.json');
  await buildFace({ input, json, svg: join(folder, 'crop.svg'), crop: { left: 0, top: 0, width: 1, height: 0.5 }, step: 4, threshold: 0 });
  const face = JSON.parse(readFileSync(json, 'utf8'));
  assert.deepEqual([face.w, face.h], [40, 20]);
  assert.ok(face.points.every(([, , b]) => b < 9), 'No point of the white band is left');
});

test('the file gives the size and the eye in the crop, not in the photo', async () => {
  const input = await plain('eye.png', 40, 40, 200);
  const json = join(folder, 'eye.json');
  // The eye at (0.5, 0.25) of the photo, radius 0.05 of its width; the crop is the left half
  // shifted down by a quarter.
  await buildFace({ input, json, svg: join(folder, 'eye.svg'), crop: { left: 0.25, top: 0.125, width: 0.5, height: 0.5 }, eye: { x: 0.5, y: 0.25, r: 0.05 }, step: 4, threshold: 0 });
  const face = JSON.parse(readFileSync(json, 'utf8'));
  assert.deepEqual([face.w, face.h], [20, 20]);
  assert.deepEqual(face.eye, { x: 0.5, y: 0.25, r: 0.1 });
});

test('the still SVG has the crop as its view box and one circle per point', async () => {
  const input = await plain('still.png', 40, 40, 200);
  const svg = join(folder, 'still.svg');
  const { points } = await buildFace({ input, json: join(folder, 'still.json'), svg, crop: whole, step: 8, threshold: 0 });
  const text = readFileSync(svg, 'utf8');
  assert.match(text, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 40 40"/);
  assert.equal((text.match(/<circle /g) ?? []).length, points);
  assert.match(text, /<circle cx="4" cy="4" r="[\d.]+"/);
});

test('a missing photo stops with its path in the message', async () => {
  const input = join(folder, 'no-photo.webp');
  await assert.rejects(buildFace({ input, json: join(folder, 'x.json'), svg: join(folder, 'x.svg'), crop: whole, step: 4, threshold: 0 }), (error) => error.message.includes(input) && /assets-src\/README\.md/.test(error.message));
});

test('the ceiling reaches the points, and contrast evens out a flat image', async () => {
  const input = await banded();
  const json = join(folder, 'ceiling.json');
  // The white band is above the ceiling: only the grey top half gives points.
  await buildFace({ input, json, svg: join(folder, 'ceiling.svg'), crop: whole, step: 4, threshold: 0, ceiling: 200, contrast: true });
  const face = JSON.parse(readFileSync(json, 'utf8'));
  assert.equal(face.points.length, 50);
  assert.ok(face.points.every(([, y]) => y < 0.5));
});
