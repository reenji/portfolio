// Builds the face from the owner's photo: the points the desk draws (src/data/rosto.json) and a
// still SVG for pages without JavaScript (public/rosto.svg). The photo itself stays in
// assets-src/ and never ships: only this script reads it, with sharp, when run by hand
// (npm run rosto).
//
// buildFace({ input, json, svg, crop, eye, step, threshold }) → Promise<{ points: number }>
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { facePoints } from '../src/lib/face-points.js';

// The crop is a box in fractions of the photo (left, top, width, height): the head above the
// mouth, leaving out what is below it.
// The eye (x, y and radius, in fractions of the photo) is written in the crop's fractions, where
// the desk draws its frame.
const round = (value) => Math.round(value * 1000) / 1000;
const inCrop = (eye, crop) => ({ x: round((eye.x - crop.left) / crop.width), y: round((eye.y - crop.top) / crop.height), r: round(eye.r / crop.width) });

export async function buildFace({ input, json, crop, eye, step, threshold }) {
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
  writeFileSync(json, `${JSON.stringify({ w: info.width, h: info.height, eye: eye ? inCrop(eye, crop) : null, points })}\n`);
  return { points: points.length };
}
