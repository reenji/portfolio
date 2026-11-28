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

test('cells darker than the threshold give no point', () => {
  // Three cells: 10, 120 and 250 on average; a threshold of 100 keeps the last two.
  const gray = image(6, 2, (x) => [10, 120, 250][Math.floor(x / 2)]);
  assert.equal(facePoints(gray, 6, 2, { step: 2, threshold: 100 }).length, 2);
  assert.equal(facePoints(gray, 6, 2, { step: 2, threshold: 0 }).length, 3);
});

test('brightness becomes a bucket from 0 to 9', () => {
  // 0, 128 and 255 on average: buckets 0, 5 and 9.
  const gray = image(6, 2, (x) => [0, 128, 255][Math.floor(x / 2)]);
  assert.deepEqual(facePoints(gray, 6, 2, { step: 2, threshold: 0 }).map(([, , b]) => b), [0, 5, 9]);
});

test('coordinates are the cell centres, from 0 to 1, with three decimals', () => {
  // A 6 × 3 image read in 3-pixel cells: centres at 1.5 and 4.5 across, 1.5 down.
  const points = facePoints(image(6, 3, () => 200), 6, 3, { step: 3, threshold: 0 });
  assert.deepEqual(points.map(([x, y]) => [x, y]), [[0.25, 0.5], [0.75, 0.5]]);
  const [[x]] = facePoints(image(7, 1, () => 200), 7, 1, { step: 1, threshold: 0 });
  assert.equal(x, 0.071);
});

test('a ceiling drops the cells brighter than it, and the buckets span threshold to ceiling', () => {
  // A bright sky behind a darker face: 30, 90, 150 and 200; threshold 30, ceiling 150.
  const gray = image(8, 2, (x) => [30, 90, 150, 200][Math.floor(x / 2)]);
  const points = facePoints(gray, 8, 2, { step: 2, threshold: 30, ceiling: 150 });
  assert.deepEqual(points.map(([, , b]) => b), [0, 5, 9]);
});
