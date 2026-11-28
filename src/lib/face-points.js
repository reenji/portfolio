// The face is drawn from points: the owner's photo, in grayscale, read on a grid. Each cell
// gives one point, placed at the cell's centre with the cell's brightness; cells darker than the
// threshold give none, so the background drops out.
//
// A ceiling drops the cells brighter than it too (a bright sky behind the head), and the
// brightness buckets then span threshold to ceiling.
//
// facePoints(gray: Uint8Array, width, height, { step, threshold, ceiling = 255 }) → [x, y, b][]
//   x, y: 0 to 1, three decimals; b: brightness bucket, 0 to 9.
export function facePoints(gray, width, height, { step, threshold, ceiling = 255 }) {
  const round = (value) => Math.round(value * 1000) / 1000;
  const points = [];
  for (let top = 0; top + step <= height; top += step) {
    for (let left = 0; left + step <= width; left += step) {
      let sum = 0;
      for (let y = top; y < top + step; y += 1) for (let x = left; x < left + step; x += 1) sum += gray[y * width + x];
      const brightness = sum / (step * step);
      if (brightness < threshold || brightness > ceiling) continue;
      const bucket = ((brightness - threshold) / (ceiling - threshold)) * 10;
      points.push([round((left + step / 2) / width), round((top + step / 2) / height), Math.min(9, Math.floor(bucket))]);
    }
  }
  return points;
}
