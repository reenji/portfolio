// Builds the face from the owner's photo: the points the desk draws (src/data/rosto.json) and a
// still SVG for pages without JavaScript (public/rosto.svg). The photo itself stays in
// assets-src/ and never ships: only this script reads it, with sharp, when run by hand
// (npm run rosto).
//
// buildFace({ input, json, svg, crop, step, threshold }) → Promise<{ points: number }>
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { facePoints } from '../src/lib/face-points.js';

export async function buildFace({ input, json, step, threshold }) {
  const { data, info } = await sharp(input).grayscale().raw().toBuffer({ resolveWithObject: true });
  const points = facePoints(data, info.width, info.height, { step, threshold });
  writeFileSync(json, `${JSON.stringify({ w: info.width, h: info.height, points })}\n`);
  return { points: points.length };
}
