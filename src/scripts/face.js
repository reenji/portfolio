// The face on the desk: the points of src/data/rosto.json (npm run rosto) drawn as characters on
// the face's canvas, brighter points as denser characters. The still image under the canvas is
// what shows until the canvas has drawn, and without this script.
import face from '../data/rosto.json';

// From the faintest point to the brightest.
const RAMP = '.,:;-=+*#@';
// The face breathes: each point's light rises and falls slowly, out of step with its neighbours.
// It is redrawn about 15 times a second, enough for a slow change.
const BREATH_MS = 4000;
const FRAME_MS = 66;

// What the eye is doing, for the rest of the desk (the status bar reads it): tracking, blinking
// or still. It only announces a change.
const STILL_AFTER_MS = 3000;
let faceState = 'still';
function announceFace(state) {
  if (state === faceState) return;
  faceState = state;
  document.dispatchEvent(new CustomEvent('face:state', { detail: { state } }));
}

// The readouts beside the eye: where the cursor is in the window, from 0 to 1.
function setupReadouts(figure) {
  const x = figure.querySelector('[data-readout="x"]');
  const y = figure.querySelector('[data-readout="y"]');
  if (!x || !y) return;
  // A mouse sends many moves a frame: keep the last one, write it once per frame.
  let pointer = null;
  let queued = 0;
  // A dashed line from the eye to the cursor, over the whole window; it lets every click through.
  // Only with a fine pointer (a touch screen has no cursor to point at) and without reduced motion.
  const drawsLine = matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svgNs = 'http://www.w3.org/2000/svg';
  const overlay = document.createElementNS(svgNs, 'svg');
  overlay.setAttribute('class', 'face-line');
  overlay.setAttribute('aria-hidden', 'true');
  const line = document.createElementNS(svgNs, 'line');
  overlay.append(line);
  document.body.append(overlay);
  const eye = figure.querySelector('.face-eye');

  // Entering the eye frame makes it blink, once per entry.
  const hud = figure.querySelector('.face-hud');
  let inside = false;
  const blink = () => {
    hud.classList.remove('is-blinking');
    void hud.getBoundingClientRect();
    hud.classList.add('is-blinking');
    announceFace('blinking');
    setTimeout(() => {
      hud.classList.remove('is-blinking');
      announceFace('tracking');
    }, 300);
  };

  const write = () => {
    queued = 0;
    if (eye && hud) {
      const frame = eye.getBoundingClientRect();
      const now = pointer.clientX >= frame.left && pointer.clientX <= frame.right && pointer.clientY >= frame.top && pointer.clientY <= frame.bottom;
      if (now && !inside) blink();
      inside = now;
    }
    x.textContent = (pointer.clientX / innerWidth).toFixed(2);
    y.textContent = (pointer.clientY / innerHeight).toFixed(2);
    if (!eye || !drawsLine) return;
    const box = eye.getBoundingClientRect();
    line.setAttribute('x1', String(box.left + box.width / 2));
    line.setAttribute('y1', String(box.top + box.height / 2));
    line.setAttribute('x2', String(pointer.clientX));
    line.setAttribute('y2', String(pointer.clientY));
    overlay.classList.add('is-on');
  };
  let resting = 0;
  addEventListener('pointermove', (event) => {
    pointer = event;
    if (!queued) queued = requestAnimationFrame(write);
    if (faceState !== 'blinking') announceFace('tracking');
    clearTimeout(resting);
    resting = setTimeout(() => announceFace('still'), STILL_AFTER_MS);
  }, { passive: true });
}

export function setupFace() {
  const figure = document.querySelector('.face');
  const canvas = figure?.querySelector('[data-face-canvas]');
  if (figure) setupReadouts(figure);
  // Without points (an empty or broken face file) there is nothing to draw: the still face stays.
  if (!canvas || !Array.isArray(face?.points) || !face.points.length) return;
  // A canvas that cannot draw (disabled, out of memory, blocked) leaves the still face.
  let context = null;
  try {
    context = canvas.getContext('2d');
  } catch {}
  if (!context) return;
  // Read once, not every frame: the ink (again on a theme switch) and whether this is a phone
  // (again on a resize).
  let ink = getComputedStyle(figure).color;
  let phone = matchMedia('(max-width: 899px)').matches;
  let width = 0;
  let height = 0;

  // Fits the canvas to its box, sharp on high-density screens: as many canvas pixels as device
  // pixels, drawn in CSS pixels.
  const fit = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const draw = (time = 0) => {
    context.clearRect(0, 0, width, height);
    // One character per point, about as wide as the gap between two points.
    const cell = (width / face.w) * 5;
    context.font = `${Math.max(4, cell * 1.4)}px "Geist Mono", monospace`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    // The page's ink: light on the dark theme, dark on the light one.
    context.fillStyle = ink;
    // A phone draws every other point: half the work, on a face a third the size.
    const every = phone ? 2 : 1;
    face.points.forEach(([x, y, b], index) => {
      if (index % every) return;
      context.globalAlpha = still ? 1 : 0.7 + 0.3 * Math.sin((time / BREATH_MS) * Math.PI * 2 + index * 0.37);
      context.fillText(RAMP[b], x * width, y * height);
    });
    context.globalAlpha = 1;
    figure.classList.add('is-drawn');
  };

  // It only moves while it is seen: on screen, in a visible tab.
  let last = 0;
  let onScreen = true;
  let running = 0;
  // With reduced motion it is drawn once and stays still.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Nor while the opening covers it.
  const intro = document.querySelector('[data-intro]');
  const seen = () => !still && onScreen && document.visibilityState !== 'hidden' && (!intro || intro.hidden);
  const frame = (time) => {
    running = 0;
    if (!seen()) return;
    if (time - last >= FRAME_MS) {
      last = time;
      draw(time);
    }
    running = requestAnimationFrame(frame);
  };
  const play = () => {
    if (!running && seen()) running = requestAnimationFrame(frame);
  };

  fit();
  draw();
  play();
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    play();
  }).observe(canvas);
  document.addEventListener('visibilitychange', play);
  // A theme switch changes the ink: draw again in the new one.
  document.addEventListener('theme:change', () => {
    ink = getComputedStyle(figure).color;
    draw(last);
  });
  // The opening ends: start breathing.
  if (intro) new MutationObserver(play).observe(intro, { attributes: true, attributeFilter: ['hidden'] });
  // A new size (window, layout, rotation) redraws at that size.
  new ResizeObserver(() => {
    phone = matchMedia('(max-width: 899px)').matches;
    fit();
    draw(last);
  }).observe(canvas);
}
