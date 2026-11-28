// The opening, on a first visit to the home: an editor with this repository's iris.js, the command
// that runs it, the face's points flying in, a zoom into the eye, the eye turning into the commit
// iris, and the desk. Its steps and timings are in src/lib/intro.js; this plays them, marking the
// step on the overlay (data-step) for the styles.
import { INTRO_STEPS, introTotal } from '../lib/intro.js';

export function setupIntro() {
  const intro = document.querySelector('[data-intro]');
  if (!intro) return;
  const timers = [];
  // What each step does besides marking itself; filled in step by step.
  const actions = {
    desk: () => intro.classList.add('is-leaving'),
  };

  const end = () => {
    timers.forEach(clearTimeout);
    intro.hidden = true;
    intro.classList.remove('is-leaving');
    delete intro.dataset.step;
  };

  intro.hidden = false;
  for (const step of INTRO_STEPS) {
    timers.push(setTimeout(() => {
      intro.dataset.step = step.id;
      actions[step.id]?.(step);
    }, step.at));
  }
  timers.push(setTimeout(end, introTotal()));
}
