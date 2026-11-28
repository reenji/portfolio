// Builds the face from the owner's photo: the points the desk draws (src/data/rosto.json) and a
// still SVG for pages without JavaScript (public/rosto.svg). The photo itself stays in
// assets-src/ and never ships: only this script reads it, with sharp, when run by hand
// (npm run rosto).
//
// buildFace({ input, json, svg, crop, step, threshold }) → Promise<{ points: number }>
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { facePoints } from '../src/lib/face-points.js';

// The crop is a box in fractions of the photo (left, top, width, height): the head above the
// mouth, leaving out what is below it.
export async function buildFace({ input, json, crop, step, threshold }) {
  const image = sharp(input);
  const { width, height } = await image.metadata();
  const box = {
    left: Math.round(crop.left * width),
    top: Math.round(crop.top * height),
    width: Math.round(crop.width * width),
    height: Math.round(crop.height * height),
  };
  const { data, info } = await image.extract(box).grayscale().raw().toBuffer({ resolveWithObject: true });
  const points = facePoints(data, info.width, info.height, { step, threshold });
  writeFileSync(json, `${JSON.stringify({ w: info.width, h: info.height, points })}\n`);
  return { points: points.length };
}
