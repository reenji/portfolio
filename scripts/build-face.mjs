// Builds the face from the owner's photo: the points the desk draws (src/data/rosto.json) and a
// still SVG for pages without JavaScript (public/rosto.svg). The photo itself stays in
// assets-src/ and never ships: only this script reads it, with sharp, when run by hand
// (npm run rosto).
//
// buildFace({ input, json, svg, crop, eye, step, threshold, ceiling, contrast }) → Promise<{ points: number }>
// contrast: local contrast (CLAHE) before reading, so the eyes and the nose stand out of the skin.
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { facePoints } from '../src/lib/face-points.js';

// The crop is a box in fractions of the photo (left, top, width, height): the head above the
// mouth, leaving out what is below it.
// The eye (x, y and radius, in fractions of the photo) is written in the crop's fractions, where
// the desk draws its frame.
const round = (value) => Math.round(value * 1000) / 1000;
const inCrop = (eye, crop) => ({ x: round((eye.x - crop.left) / crop.width), y: round((eye.y - crop.top) / crop.height), r: round(eye.r / crop.width) });

// The still face, for pages without JavaScript: one light dot per point, larger where brighter, on
// a transparent ground. The page inverts it on the light theme.
const stillSvg = (width, height, points, step) => {
  const dots = points.map(([x, y, b]) => `<circle cx="${round(x * width)}" cy="${round(y * height)}" r="${round((step / 2) * (0.1 + (b / 9) * 0.85))}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="#fafaf8">${dots.join('')}</svg>\n`;
};

export async function buildFace({ input, json, svg, crop, eye, step, threshold, ceiling, contrast = false }) {
  if (!existsSync(input)) throw new Error(`The photo is missing: ${input}. See assets-src/README.md for where it goes.`);
  const image = sharp(input);
  const { width, height } = await image.metadata();
  const box = {
    left: Math.round(crop.left * width),
    top: Math.round(crop.top * height),
    width: Math.round(crop.width * width),
    height: Math.round(crop.height * height),
  };
  let gray = image.extract(box).grayscale();
  // The contrast window is a tenth of the crop's shorter side (48 px on the photo), never larger
  // than the image, which sharp refuses.
  const window = Math.max(2, Math.floor(Math.min(box.width, box.height) / 10));
  if (contrast) gray = gray.clahe({ width: window, height: window, maxSlope: 4 });
  const { data, info } = await gray.raw().toBuffer({ resolveWithObject: true });
  const points = facePoints(data, info.width, info.height, { step, threshold, ceiling });
  writeFileSync(json, `${JSON.stringify({ w: info.width, h: info.height, eye: eye ? inCrop(eye, crop) : null, points })}\n`);
  writeFileSync(svg, stillSvg(info.width, info.height, points, step));
  return { points: points.length };
}

// npm run rosto: the owner's photo in, the points and the still face out. The crop and the eye are
// fractions of the photo, set by looking at it: the head above the mouth, without the hand.
export const DEFAULTS = {
  input: 'assets-src/rosto/foto.webp',
  json: 'src/data/rosto.json',
  svg: 'public/rosto.svg',
  crop: { left: 0.42, top: 0.02, width: 0.4, height: 0.29 },
  eye: { x: 0.585, y: 0.248, r: 0.03 },
  step: 5,
  // The hair is near black and the sky behind it bright: both drop out, the skin stays.
  threshold: 55,
  ceiling: 170,
  contrast: true,
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { points } = await buildFace(DEFAULTS);
  console.log(`${DEFAULTS.json} and ${DEFAULTS.svg}: ${points} points.`);
}
