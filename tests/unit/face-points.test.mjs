import assert from 'node:assert/strict';
import { test } from 'node:test';
import { facePoints } from '../../src/lib/face-points.js';

// A width × height grayscale image whose pixels come from value(x, y).
const image = (width, height, value) => {
  const gray = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) gray[y * width + x] = value(x, y);
  return gray;
};

test('a grid of step pixels gives one point per cell, row by row', () => {
  const gray = image(6, 4, (x) => 40 * x + 20);
  const points = facePoints(gray, 6, 4, { step: 2, threshold: 0 });
  assert.equal(points.length, 3 * 2);
  const order = points.map(([x, y]) => [y, x]);
  assert.deepEqual(order, [...order].sort((a, b) => a[0] - b[0] || a[1] - b[1]));
});

test('each cell gives the average of its pixels, not just one of them', () => {
  // A cell of 0, 100, 200 and 100 reads like a cell of four 100s.
  const mixed = facePoints(Uint8Array.from([0, 100, 100, 200]), 2, 2, { step: 2, threshold: 0 });
  const even = facePoints(Uint8Array.from([100, 100, 100, 100]), 2, 2, { step: 2, threshold: 0 });
  assert.deepEqual(mixed, even);
});
