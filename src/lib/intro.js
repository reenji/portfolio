// The opening's steps, in order, each with when it starts and how long it lasts (ms). The page
// script plays them; this module only says what they are, so the timing is tested on its own.
//
// INTRO_STEPS: { id, at, duration }[]; introTotal() → number (≤ 4000 ms)
const DURATIONS = [
  ['editor', 500], // the editor with iris.js
  ['command', 600], // :!node iris.js typed on its command line
  ['face', 900], // the face's points fly in
  ['eye', 600], // a zoom into the eye
  ['iris', 800], // the eye becomes the commit iris
  ['desk', 500], // the desk appears, the iris settles in the panel
];

export const INTRO_STEPS = DURATIONS.reduce((steps, [id, duration]) => {
  const before = steps.at(-1);
  return [...steps, { id, at: before ? before.at + before.duration : 0, duration }];
}, []);

export function introTotal() {
  const last = INTRO_STEPS.at(-1);
  return last.at + last.duration;
}
