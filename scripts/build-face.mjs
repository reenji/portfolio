// Builds the face from the owner's photo: the points the desk draws (src/data/rosto.json) and a
// still SVG for pages without JavaScript (public/rosto.svg). The photo itself stays in
// assets-src/ and never ships: only this script reads it, with sharp, when run by hand
// (npm run rosto).
//
// buildFace({ input, json, svg, crop, step, threshold }) → Promise<{ points: number }>
export async function buildFace(options) {
  return { points: 0 };
}
