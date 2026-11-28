// The terminal on the home page. Every answer is already in the HTML, as a section; without this
// script they all show, one after the other. On the desk (900 px and wider) the session starts
// with a few answers and the others wait for their command, typed at the prompt or picked
// elsewhere on the desk.

const DESK = '(min-width: 900px)';
// The answers the desk starts with, in this order.
const START = ['whoami', 'fetch', 'links'];

export function setupTerminal() {
  const terminal = document.querySelector('#terminal');
  const transcript = terminal?.querySelector('.transcript');
  if (!transcript) return;
  const sections = [...transcript.querySelectorAll(':scope > .cmd')];
  const byId = new Map(sections.map((section) => [section.dataset.cmd, section]));

  // Puts the transcript in its starting state: on the desk the start answers, in order; on a phone
  // every answer, in the order of the page.
  const reset = () => {
    const desk = matchMedia(DESK).matches;
    for (const section of sections) section.hidden = desk && !START.includes(section.dataset.cmd);
    const order = desk ? [...START.map((id) => byId.get(id)), ...sections.filter((section) => !START.includes(section.dataset.cmd))] : sections;
    transcript.append(...order.filter(Boolean));
  };
  // Shows an answer at the end of the transcript, its command line in view.
  const show = (section) => {
    section.hidden = false;
    transcript.append(section);
    section.scrollIntoView({ block: 'start' });
  };

  reset();
  // A link to an answer, shared or from a project page, shows it.
  const linked = byId.get(decodeURIComponent(location.hash).replace(/^#cmd-/, ''));
  if (linked) show(linked);
}
