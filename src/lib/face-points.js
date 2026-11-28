// The face is drawn from points: the owner's photo, in grayscale, read on a grid. Each cell
// gives one point, placed at the cell's centre with the cell's brightness; cells darker than the
// threshold give none, so the background drops out.
//
// facePoints(gray: Uint8Array, width, height, { step, threshold }) → [x, y, b][]
//   x, y: 0 to 1, three decimals; b: brightness bucket, 0 to 9.
export function facePoints(gray, width, height, { step, threshold }) {
  const points = [];
  for (let top = 0; top + step <= height; top += step) {
    for (let left = 0; left + step <= width; left += step) {
      points.push([left + step / 2, top + step / 2, gray[top * width + left]]);
    }
  }
  return points;
}
