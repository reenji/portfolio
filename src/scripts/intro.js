// The opening, on a first visit to the home: an editor with this repository's iris.js, the command
// that runs it, the face's points flying in, a zoom into the eye, the eye turning into the commit
// iris, and the desk. Its steps and timings are in src/lib/intro.js; this plays them, marking the
// step on the overlay (data-step) for the styles.
import face from '../data/rosto.json';
import { INTRO_STEPS, introTotal } from '../lib/intro.js';

// From the faintest point to the brightest, as on the desk.
const RAMP = '.,:;-=+*#@';

const SEEN_KEY = 'intro-vista';

export function setupIntro() {
  const intro = document.querySelector('[data-intro]');
  if (!intro) return;
  // Once per session: the first visit of it, whatever it shows, counts, so the opening never drops
  // into the middle of a visit. Storage can be blocked (private windows, strict settings): then
  // it plays and ends as usual, just not remembered.
  let seen = false;
  try {
    seen = Boolean(sessionStorage.getItem(SEEN_KEY));
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {}
  if (seen) return;
  // Nothing moves for a visitor who asks for less motion: the desk at once.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // A link to one of the terminal's answers came for that answer: no opening in its way.
  if (location.hash.startsWith('#cmd-')) return;
  const timers = [];
  // What each step does besides marking itself; filled in step by step.
  const typed = intro.querySelector('.intro-typed');
  const skip = document.querySelector('[data-intro-skip]');
  const stage = intro.querySelector('.intro-stage');

  // The face's points fly in from all over the window and settle into the face, centred on the
  // stage, at the size of the desk's face.
  const flyIn = ({ duration }) => {
    if (!face?.points?.length) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'intro-face';
    const width = Math.min(innerWidth * 0.8, 520);
    const height = (width * face.h) / face.w;
    const ratio = devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    stage.append(canvas);
    const context = canvas.getContext('2d');
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const ink = getComputedStyle(intro).color;
    // Each point starts somewhere off its place, scattered over three times the face's size.
    const starts = face.points.map(() => [(Math.random() - 0.5) * 3 + 0.5, (Math.random() - 0.5) * 3 + 0.5]);
    const cell = (width / face.w) * 5;
    const start = performance.now();
    const frame = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      context.clearRect(0, 0, width, height);
      context.font = `${Math.max(4, cell * 1.4)}px "Geist Mono", monospace`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = ink;
      face.points.forEach(([x, y, b], index) => {
        const [sx, sy] = starts[index];
        context.fillText(RAMP[b], (sx + (x - sx) * eased) * width, (sy + (y - sy) * eased) * height);
      });
      if (progress < 1 && !intro.hidden) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  const actions = {
    // The command types itself in over its step, a character at a time; its whole text is there
    // from the start (--typed, in characters, read by intro.css).
    command: ({ duration }) => {
      const length = typed.textContent.length;
      const start = performance.now();
      const frame = (now) => {
        const count = Math.min(length, Math.ceil(((now - start) / (duration * 0.8)) * length));
        typed.style.setProperty('--typed', String(count));
        if (count < length && !intro.hidden) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    },
    face: flyIn,
    // A zoom into the eye: the face grows around it until the eye fills the window.
    eye: () => {
      const canvas = stage.querySelector('.intro-face');
      if (!canvas || !face.eye) return;
      canvas.style.transformOrigin = `${face.eye.x * 100}% ${face.eye.y * 100}%`;
      canvas.classList.add('is-zoomed');
    },
    // The eye becomes the commit iris: a copy of the panel's iris opens in the stage, its strokes
    // radiating out from the pupil. The copy drops its defs and uses the panel's (one id each).
    iris: () => {
      const source = document.querySelector('.panel [data-iris]');
      if (!source) return;
      const iris = source.cloneNode(true);
      iris.querySelector('defs')?.remove();
      iris.removeAttribute('data-iris');
      iris.classList.add('intro-iris');
      iris.querySelectorAll('path[data-tone], .iris-pupil').forEach((part) => part.classList.add('is-on'));
      stage.append(iris);
      requestAnimationFrame(() => iris.classList.add('is-open'));
    },
    // The desk appears: the opening fades out while its iris moves onto the panel's, so the
    // iris seems to settle in its place.
    desk: () => {
      const iris = stage.querySelector('.intro-iris');
      const target = document.querySelector('.panel [data-iris]')?.getBoundingClientRect();
      if (iris && target?.width) {
        const box = iris.getBoundingClientRect();
        const scale = target.width / box.width;
        const dx = target.left + target.width / 2 - (box.left + box.width / 2);
        const dy = target.top + target.height / 2 - (box.top + box.height / 2);
        iris.classList.add('is-settling');
        iris.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      }
      intro.classList.add('is-leaving');
    },
  };

  // A key, a click, a tap or a scroll skips to the desk. Tab is left alone: it moves the focus.
  const skipOnKey = (event) => {
    if (event.key === 'Tab' || event.key === 'Shift') return;
    end();
  };
  const skips = [['keydown', skipOnKey], ['pointerdown', () => end()], ['wheel', () => end()], ['touchstart', () => end()]];

  // While it plays, everything behind it is inert: the keyboard reaches only the skip button.
  // The overlay and the button move to the end of the body, outside what turns inert.
  const behind = () => [...document.body.children].filter((element) => element !== intro && element !== skip && element.tagName !== 'SCRIPT');

  const end = () => {
    const playing = !intro.hidden;
    timers.forEach(clearTimeout);
    behind().forEach((element) => { element.inert = false; });
    skips.forEach(([type, listener]) => removeEventListener(type, listener, true));
    stage.replaceChildren();
    if (skip) skip.hidden = true;
    intro.hidden = true;
    intro.classList.remove('is-leaving');
    delete intro.dataset.step;
    // The focus goes to the terminal, where the visitor carries on.
    if (playing) document.querySelector('#terminal')?.focus({ preventScroll: true });
  };

  document.body.append(intro, ...(skip ? [skip] : []));
  behind().forEach((element) => { element.inert = true; });
  intro.hidden = false;
  if (skip) {
    skip.hidden = false;
    skip.addEventListener('click', () => end());
  }
  skips.forEach(([type, listener]) => addEventListener(type, listener, { capture: true, passive: true }));
  for (const step of INTRO_STEPS) {
    timers.push(setTimeout(() => {
      intro.dataset.step = step.id;
      actions[step.id]?.(step);
    }, step.at));
  }
  timers.push(setTimeout(end, introTotal()));
}
