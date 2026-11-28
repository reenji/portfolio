// The face on the desk: the points of src/data/rosto.json (npm run rosto) drawn as characters on
// the face's canvas, brighter points as denser characters. The still image under the canvas is
// what shows until the canvas has drawn, and without this script.
import face from '../data/rosto.json';

// From the faintest point to the brightest.
const RAMP = '.,:;-=+*#@';

export function setupFace() {
  const figure = document.querySelector('.face');
  const canvas = figure?.querySelector('[data-face-canvas]');
  if (!canvas) return;
  const context = canvas.getContext('2d');

  const draw = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    // Sharp on high-density screens: as many canvas pixels as device pixels, drawn in CSS pixels.
    const ratio = devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    // One character per point, about as wide as the gap between two points.
    const cell = (width / face.w) * 5;
    context.font = `${Math.max(4, cell * 1.4)}px "Geist Mono", monospace`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#fafaf8';
    for (const [x, y, b] of face.points) context.fillText(RAMP[b], x * width, y * height);
    figure.classList.add('is-drawn');
  };
  draw();
  // A new size (window, layout, rotation) redraws at that size.
  new ResizeObserver(() => draw()).observe(canvas);
}
