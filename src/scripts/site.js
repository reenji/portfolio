// Page behaviour for every page: mobile menu, language choice, the English 404, and the motion
// of the approved prototype. Nothing here is needed to read the page: without this script, or
// with reduced motion, everything is shown at once. Values set at run time go through CSSOM
// (element.style), which the CSP allows; the markup itself carries no inline styles. The areas
// of the new desk live in their own modules, imported here into one bundled script.

import { setupTheme } from './theme.js';

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOCALE_COOKIE = 'site-locale';
const YEAR_IN_SECONDS = 31536000;

function setupMenu() {
  const nav = document.querySelector('[data-nav]');
  const toggle = nav?.querySelector('[data-menu-toggle]');
  if (!nav || !toggle) return;
  const label = toggle.querySelector('[data-menu-label]');
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? toggle.dataset.closeLabel : toggle.dataset.openLabel;
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('#menu a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
    setOpen(false);
    toggle.focus();
  });
}

// The locale middleware sends visitors to the language they picked last.
function setupLanguage() {
  document.querySelectorAll('[data-lang]').forEach((link) => {
    link.addEventListener('click', () => {
      const secure = location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(link.dataset.lang)}; Max-Age=${YEAR_IN_SECONDS}; Path=/; SameSite=Lax${secure}`;
    });
  });
}

function setupNotFound() {
  const page = document.querySelector('[data-not-found]');
  if (!page || !/^\/en(\/|$)/.test(location.pathname)) return;
  root.lang = 'en';
  const title = page.querySelector('[data-not-found-title]');
  title.textContent = page.dataset.titleEn;
  page.querySelector('[data-not-found-description]').textContent = page.dataset.descriptionEn;
  const home = page.querySelector('[data-not-found-home]');
  home.textContent = page.dataset.homeEn;
  home.setAttribute('href', '/en/');
  document.title = page.dataset.titleEn;
}

// Splits a title into letters, each in its own mask, keeping the words whole for line breaks.
// A word still wraps after its hyphens, as plain text would ("OLHOS-DE-DEUS"), so each part
// gets its own box. Screen readers get the plain title.
function splitTitles() {
  document.querySelectorAll('[data-split]').forEach((title) => {
    const text = title.textContent.trim();
    const plain = document.createElement('span');
    plain.className = 'sr-only';
    plain.textContent = text;
    const letters = document.createElement('span');
    letters.className = 'split';
    letters.setAttribute('aria-hidden', 'true');
    let index = 0;
    text.split(/\s+/).forEach((word, position) => {
      if (position > 0) letters.append(' ');
      word.split(/(?<=-)/).forEach((part, partIndex) => {
        if (partIndex > 0) letters.append(document.createElement('wbr'));
        const wordBox = document.createElement('span');
        wordBox.className = 'word';
        for (const character of part) {
          const mask = document.createElement('span');
          mask.className = 'mask';
          const letter = document.createElement('span');
          letter.className = 'ch';
          letter.textContent = character;
          letter.style.setProperty('--i', String(index));
          index += 1;
          mask.append(letter);
          wordBox.append(mask);
        }
        letters.append(wordBox);
      });
    });
    title.replaceChildren(plain, letters);
  });
}

// The technology band moves for more than five seconds, so it has a pause button (WCAG 2.2.2)
// besides pausing under the cursor.
function setupMarquee() {
  const band = document.querySelector('[data-marquee]');
  const toggle = band?.querySelector('[data-marquee-toggle]');
  if (!toggle) return;
  toggle.addEventListener('click', () => {
    const paused = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', String(paused));
    band.classList.toggle('is-paused', paused);
  });
}

// The eye: outline drawn, iris swept clockwise while the commit counter runs, then the pupil and
// a blink. Afterwards it follows the cursor over the hero and blinks when the cursor reaches it.
function setupIris() {
  const eye = document.querySelector('[data-iris]');
  if (!eye) return;
  const strokes = [...eye.querySelectorAll('path[data-tone]')];
  const pupil = eye.querySelector('.iris-pupil');
  const counter = document.querySelector('[data-count]');
  const total = Number(counter?.dataset.count ?? 0);

  if (reduceMotion) {
    strokes.forEach((stroke) => stroke.classList.add('is-on'));
    pupil.classList.add('is-on');
    return;
  }

  const blink = () => {
    eye.classList.remove('is-blinking');
    void eye.getBoundingClientRect();
    eye.classList.add('is-blinking');
  };
  eye.addEventListener('animationend', () => eye.classList.remove('is-blinking'));
  // A decoration, not a control: it blinks when the cursor reaches it, with nothing to click.
  eye.addEventListener('pointerenter', blink);

  const tones = Math.max(...strokes.map((stroke) => Number(stroke.dataset.tone))) + 1;
  const start = 450;
  const step = 48;
  const sweep = tones * step;
  strokes.forEach((stroke) => setTimeout(() => stroke.classList.add('is-on'), start + Number(stroke.dataset.tone) * step));
  if (counter) {
    counter.textContent = '0';
    const begin = performance.now() + start;
    const tick = (now) => {
      const progress = Math.min(1, Math.max(0, (now - begin) / sweep));
      counter.textContent = String(Math.round(total * (1 - (1 - progress) ** 3)));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  setTimeout(() => pupil.classList.add('is-on'), start + sweep - 300);
  setTimeout(blink, start + sweep + 450);

  const look = eye.querySelector('.iris-look');
  const hero = eye.closest('.hero') ?? document.body;
  hero.addEventListener('pointermove', (event) => {
    const box = eye.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (event.clientX - (box.left + box.width / 2)) / (box.width / 2)));
    const y = Math.max(-1, Math.min(1, (event.clientY - (box.top + box.height / 2)) / (box.height / 2)));
    // SVG user units: the iris moves up to 70 sideways and 34 up or down inside the lids.
    look.style.transform = `translate(${(x * 70).toFixed(1)}px, ${(y * 34).toFixed(1)}px)`;
  });
  hero.addEventListener('pointerleave', () => {
    look.style.transform = '';
  });
}

function setupReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-in'));
    return;
  }
  // Shown once its top passes 90% of the screen height. A share of the element's own height would
  // never be reached by a block several screens tall, such as a long case study.
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
  items.forEach((item) => observer.observe(item));
}

// "About me" lights up word by word: it starts as the text enters from the bottom and is done
// when its end reaches 70% of the screen height.
function setupScrub() {
  const paragraph = document.querySelector('[data-scrub]');
  if (!paragraph) return;
  const words = paragraph.textContent.trim().split(/\s+/).map((word) => {
    const span = document.createElement('span');
    span.className = 'w';
    span.textContent = word;
    return span;
  });
  paragraph.replaceChildren(...words.flatMap((span, index) => (index ? [' ', span] : [span])));
  if (reduceMotion) {
    words.forEach((span) => span.classList.add('is-on'));
    return;
  }
  let queued = false;
  const paint = () => {
    queued = false;
    const box = paragraph.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (innerHeight * 0.9 - box.top) / (box.height + innerHeight * 0.2)));
    const lit = Math.round(progress * words.length);
    words.forEach((span, index) => span.classList.toggle('is-on', index < lit));
  };
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  };
  paint();
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
}

// The project preview follows the cursor over the work list. Only on screens with a cursor;
// touch screens show the images inside the list instead.
function setupPreview() {
  const preview = document.querySelector('.preview');
  const list = document.querySelector('.work-list');
  if (!preview || !list || !matchMedia('(hover: hover)').matches) return;
  const layers = [...preview.children];
  let x = innerWidth / 2;
  let y = innerHeight / 2;
  let shownX = x;
  let shownY = y;
  let running = false;
  const follow = () => {
    shownX += (x - shownX) * (reduceMotion ? 1 : 0.14);
    shownY += (y - shownY) * (reduceMotion ? 1 : 0.14);
    preview.style.translate = `${shownX.toFixed(1)}px ${shownY.toFixed(1)}px`;
    running = preview.classList.contains('is-on') && (Math.abs(x - shownX) > 0.5 || Math.abs(y - shownY) > 0.5);
    if (running) requestAnimationFrame(follow);
  };
  const run = () => {
    if (running) return;
    running = true;
    requestAnimationFrame(follow);
  };
  const show = (row) => {
    const index = Number(row.dataset.preview);
    layers.forEach((layer, position) => layer.classList.toggle('is-active', position === index));
    preview.classList.add('is-on');
    run();
  };
  addEventListener('pointermove', (event) => {
    x = event.clientX;
    y = event.clientY;
    if (preview.classList.contains('is-on')) run();
  }, { passive: true });
  list.querySelectorAll('.work').forEach((row) => {
    row.addEventListener('pointerenter', () => show(row));
    row.addEventListener('focus', () => {
      const box = row.getBoundingClientRect();
      x = shownX = box.right - box.width * 0.3;
      y = shownY = box.top + box.height / 2;
      show(row);
    });
    row.addEventListener('blur', () => preview.classList.remove('is-on'));
  });
  list.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
}

// .is-ready first: it is what lifts the CSS fallback that shows the opening if this script fails.
setupTheme();
setupMenu();
setupLanguage();
setupMarquee();
setupNotFound();
splitTitles();
setupScrub();
requestAnimationFrame(() => {
  root.classList.add('is-ready');
  setupIris();
  setupReveal();
  setupPreview();
});
