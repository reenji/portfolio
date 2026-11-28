import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright';

// Runs the built pages in a real browser: the smoke test reads HTML, this one runs the scripts.
const root = resolve('dist');
assert.ok(existsSync(join(root, 'index.html')), 'Run npm run build before test:browser');
const site = JSON.parse(readFileSync(resolve('src', 'site.json'), 'utf8'));
const slugs = readdirSync(resolve('src', 'content', 'projects', 'pt-br')).filter((file) => file.endsWith('.md')).map((file) => file.slice(0, -3));

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.txt': 'text/plain', '.xml': 'application/xml',
};
function serve(root) {
  const server = createServer((request, response) => {
    let path = join(root, decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
    if (!path.startsWith(root)) path = join(root, '404.html');
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!existsSync(path)) {
      response.writeHead(404, { 'content-type': types['.html'] });
      response.end(readFileSync(join(root, '404.html')));
      return;
    }
    response.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
    response.end(readFileSync(path));
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}
const server = await serve(root);
const base = `http://127.0.0.1:${server.address().port}`;

// A copy of the site with what the owner is asked to change next: a real, longer name, and a
// project whose title can only wrap at its hyphens. Built and served beside the real build.
const STRESS_NAME = 'Maximiliano Vasconcelos';
function runInCopy(copy, script, ...args) {
  try {
    execFileSync(process.execPath, [script, ...args], { cwd: copy, stdio: 'pipe' });
  } catch (error) {
    throw new Error(`${script} failed in the stress copy:\n${error.stdout}${error.stderr}`);
  }
}
function buildStressCopy() {
  const copy = mkdtempSync(join(tmpdir(), 'portfolio-stress-'));
  try {
    for (const entry of ['astro.config.mjs', 'package.json', 'src', 'public', 'scripts']) {
      cpSync(resolve(entry), join(copy, entry), { recursive: true });
    }
    // Dependencies by link, except Astro's content cache, which must not mix with the real build's.
    mkdirSync(join(copy, 'node_modules'));
    for (const entry of readdirSync(resolve('node_modules'))) {
      if (entry !== '.astro' && entry !== '.vite') symlinkSync(resolve('node_modules', entry), join(copy, 'node_modules', entry));
    }
    const siteFile = join(copy, 'src', 'site.json');
    const data = JSON.parse(readFileSync(siteFile, 'utf8'));
    data.person.name = STRESS_NAME;
    writeFileSync(siteFile, JSON.stringify(data, null, 2));
    for (const lang of ['pt-br', 'en']) {
      writeFileSync(
        join(copy, 'src', 'content', 'projects', lang, 'olhos-de-deus.md'),
        '---\ntitle: OLHOS-DE-DEUS\nsummary: A title that can only wrap at its hyphens.\nyear: 2026\norder: 9\n---\n\nText.\n',
      );
    }
    runInCopy(copy, join(copy, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build');
    return copy;
  } catch (error) {
    removeStressCopy(copy);
    throw error;
  }
}
function removeStressCopy(copy) {
  // The dependency links go first, so nothing can follow them into the real node_modules.
  const modules = join(copy, 'node_modules');
  for (const entry of existsSync(modules) ? readdirSync(modules) : []) {
    if (lstatSync(join(modules, entry)).isSymbolicLink()) unlinkSync(join(modules, entry));
  }
  rmSync(copy, { recursive: true, force: true });
}
let stressCopy;
let stressServer;

const browser = await chromium.launch();
const errors = [];
async function open(options = {}) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`));
  return page;
}

// How far a page runs past a phone's width. On a phone (isMobile), Chromium widens the layout
// viewport to fit whatever overflows, so innerWidth grows with the page: compare with the width
// the phone was given instead.
const overflowPast = (page, width) => page.evaluate((width) => Math.max(document.documentElement.scrollWidth, window.innerWidth) - width, width);

try {
  const desktop = { viewport: { width: 1440, height: 900 } };
  const page = await open(desktop);
  for (const [path, lang] of [['/', 'pt-BR'], ['/en/', 'en']]) {
    await page.goto(base + path);
    assert.equal(await page.getAttribute('html', 'lang'), lang, `${path} renders in ${lang}`);
  }

  // The opening draws the whole iris and counts every commit. The counter is rendered with the
  // total, so it is read only once the sweep is over.
  await page.goto(`${base}/`);
  const commits = await page.getAttribute('[data-iris]', 'data-commits');
  await page.waitForFunction(
    () => document.querySelectorAll('[data-iris] path[data-tone]:not(.is-on)').length === 0 && document.querySelector('.iris-pupil')?.classList.contains('is-on'),
    null,
    { timeout: 8000 },
  );
  await page.waitForFunction((total) => document.querySelector('[data-count]')?.textContent === total, commits, { timeout: 4000 });

  // After its opening blink, the eye blinks again when the cursor reaches it.
  await page.waitForFunction(() => performance.now() > 2800 && !document.querySelector('[data-iris]').classList.contains('is-blinking'), null, { timeout: 6000 });
  await page.mouse.move(5, 5);
  await page.locator('[data-iris]').hover();
  await page.waitForFunction(() => document.querySelector('[data-iris]').classList.contains('is-blinking'), null, { timeout: 2000 })
    .catch(() => assert.fail('The eye does not blink when the cursor reaches it'));

  // The technology band moves for longer than five seconds, so the keyboard can pause it.
  const bandToggle = page.locator('[data-marquee-toggle]');
  assert.equal(await bandToggle.getAttribute('aria-pressed'), 'false', 'The band starts moving');
  await bandToggle.focus();
  await page.keyboard.press('Enter');
  assert.equal(await bandToggle.getAttribute('aria-pressed'), 'true', 'The keyboard pauses the band');
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.marquee-track')).animationPlayState), 'paused', 'A paused band stops moving');

  // Hovering a project shows its own preview.
  await page.locator('#trabalhos').scrollIntoViewIfNeeded();
  await page.locator('.work').nth(1).hover();
  await page.waitForFunction(() => document.querySelector('.preview')?.classList.contains('is-on'), null, { timeout: 4000 });
  const layer = await page.evaluate(() => [...document.querySelector('.preview').children].findIndex((child) => child.classList.contains('is-active')));
  assert.equal(layer, 1, 'The preview shows the hovered project');

  // Choosing English is remembered for the locale middleware.
  await page.goto(`${base}/`);
  await Promise.all([page.waitForURL(`${base}/en/`), page.click('[data-lang="en"]')]);
  const cookie = (await page.context().cookies()).find(({ name }) => name === 'site-locale');
  assert.equal(cookie?.value, 'en', 'The language choice is saved in site-locale');

  // A project page names itself, lists its history, and its sections appear once scrolled to.
  await page.goto(`${base}/projetos/jarvis/`);
  assert.equal(await page.getByRole('heading', { level: 1, name: 'Jarvis' }).count(), 1, 'The Jarvis page is headed by its title');
  assert.ok(await page.locator('#historico li').count() > 0, 'The Jarvis page lists its history');
  await page.locator('#historico').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#historico .case-body')).opacity === '1', null, { timeout: 4000 });

  // A case study much taller than the screen still appears when it is reached.
  const longRead = await open(desktop);
  await longRead.addInitScript(() => {
    new MutationObserver((_, observer) => {
      const body = document.querySelector('.case-body');
      if (!body) return;
      const filler = document.createElement('div');
      filler.style.height = '9000px';
      body.append(filler);
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await longRead.goto(`${base}/projetos/jarvis/`);
  await longRead.evaluate(() => document.querySelector('.case-body').scrollIntoView());
  await longRead.waitForFunction(() => getComputedStyle(document.querySelector('.case-body')).opacity === '1', null, { timeout: 4000 })
    .catch(() => assert.fail('A case study taller than the screen never appears'));

  // With reduced motion, or without JavaScript, everything is there at once.
  for (const [label, options] of [['reduced motion', { reducedMotion: 'reduce' }], ['no JavaScript', { javaScriptEnabled: false }]]) {
    const still = await open({ ...desktop, ...options });
    await still.goto(`${base}/`);
    const shown = await still.evaluate(() => {
      const opaque = (element) => {
        for (let node = element; node instanceof Element; node = node.parentElement) {
          if (Number(getComputedStyle(node).opacity) < 1) return false;
        }
        return true;
      };
      const ink = (element) => getComputedStyle(element).color === 'rgb(23, 23, 23)';
      const words = [...document.querySelectorAll('.about-text .w')];
      return {
        name: opaque(document.querySelector('.name')) && [...document.querySelectorAll('.name .ch')].every((ch) => getComputedStyle(ch).transform === 'none'),
        intro: opaque(document.querySelector('.intro')),
        works: [...document.querySelectorAll('.work')].every(opaque),
        about: words.length ? words.every(ink) : ink(document.querySelector('.about-text')),
      };
    });
    assert.deepEqual(shown, { name: true, intro: true, works: true, about: true }, `With ${label} the name, the work and the about text show at once`);
  }

  // "Ver trabalhos" lands on the work with the technology band out of sight, not parked under the
  // fixed navigation.
  for (const [label, options] of [['desktop', desktop], ['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]]) {
    const landing = await open(options);
    await landing.goto(`${base}/`);
    await landing.click('.hero .btn');
    await landing.waitForFunction(() => {
      const band = document.querySelector('[data-marquee]').getBoundingClientRect();
      const title = document.querySelector('#trabalhos-title').getBoundingClientRect();
      const nav = document.querySelector('[data-nav]').getBoundingClientRect();
      return band.bottom <= 0 && title.top >= nav.bottom;
    }, null, { timeout: 4000 }).catch(() => assert.fail(`"Ver trabalhos" leaves the technology band under the navigation (${label})`));
  }

  // Printing, or saving as PDF, gives the whole page, parts not yet scrolled to included. Browsers
  // leave dark backgrounds out of print by default, so the contact text has to print dark.
  const printed = await open(desktop);
  await printed.goto(`${base}/`);
  await printed.waitForFunction(() => document.documentElement.classList.contains('is-ready'));
  await printed.emulateMedia({ media: 'print' });
  const inPrint = await printed.evaluate(() => {
    const opaque = (element) => {
      for (let node = element; node instanceof Element; node = node.parentElement) {
        if (Number(getComputedStyle(node).opacity) < 1) return false;
      }
      return true;
    };
    const ink = (element) => getComputedStyle(element).color === 'rgb(23, 23, 23)';
    return {
      works: [...document.querySelectorAll('.work')].every(opaque),
      skills: [...document.querySelectorAll('.skill')].every(opaque),
      about: [...document.querySelectorAll('.about-text .w')].every(ink),
      contact: opaque(document.querySelector('.contact-title')) && ink(document.querySelector('.contact-title')) && ink(document.querySelector('.contact-main')),
      button: ink(document.querySelector('.hero .btn')),
      controls: getComputedStyle(document.querySelector('.marquee-toggle')).display === 'none',
    };
  });
  assert.deepEqual(
    inPrint,
    { works: true, skills: true, about: true, contact: true, button: true, controls: true },
    'Printing shows the work, the skills, the whole about text, a dark contact and button, and no pause button',
  );

  // A 390 px phone: no sideways scroll, and a menu that opens and closes.
  const phone = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  // The check has to be able to fail: a 600 px block must count as overflow.
  await phone.goto(`${base}/`);
  await phone.evaluate(() => {
    const block = document.createElement('div');
    block.style.width = '600px';
    block.style.height = '10px';
    document.body.append(block);
  });
  assert.ok(await overflowPast(phone, 390) > 0, 'The overflow check catches a 600 px block');
  for (const route of ['/', ...slugs.map((slug) => `/projetos/${slug}/`), '/en/']) {
    await phone.goto(base + route);
    const overflow = await overflowPast(phone, 390);
    assert.ok(overflow <= 0, `${route} fits a 390 px screen (${overflow}px too wide)`);
  }
  await phone.goto(`${base}/`);
  const toggle = phone.locator('[data-menu-toggle]');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false', 'The menu starts closed');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true', 'The button opens the menu');
  assert.ok(await phone.locator('#menu a[href="#contato"]').isVisible(), 'The open menu shows its links');
  await phone.keyboard.press('Escape');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false', 'Escape closes the menu');

  // Unknown routes get the 404 page, in English under /en/.
  const missing = await page.goto(`${base}/rota-inexistente/`);
  assert.equal(missing.status(), 404, 'Unknown routes answer 404');
  assert.equal(await page.locator('[data-not-found]').count(), 1, 'Unknown routes show the custom 404 page');
  await page.goto(`${base}/en/rota-inexistente/`);
  assert.equal((await page.textContent('h1')).trim(), site.locales.en.notFound.title, 'English unknown routes show the English 404 copy');
  assert.equal(await page.getAttribute('html', 'lang'), 'en', 'The English 404 page declares English');

  // What the owner changes next must not break the layout: a longer name, a hyphenated title.
  stressCopy = buildStressCopy();
  stressServer = await serve(join(stressCopy, 'dist'));
  const stressBase = `http://127.0.0.1:${stressServer.address().port}`;
  for (const width of [390, 320]) {
    const small = await open({ viewport: { width, height: 800 }, hasTouch: true, isMobile: true });
    for (const route of ['/', '/en/', '/projetos/olhos-de-deus/', '/en/projetos/olhos-de-deus/']) {
      await small.goto(stressBase + route);
      const overflow = await overflowPast(small, width);
      assert.ok(overflow <= 0, `With a longer name and a hyphenated title, ${route} fits a ${width} px screen (${overflow}px too wide)`);
    }
  }
  for (const [label, options] of [['', {}], [' without JavaScript', { javaScriptEnabled: false }]]) {
    const wide = await open({ viewport: { width: 1280, height: 800 }, ...options });
    await wide.goto(`${stressBase}/`);
    const spill = await wide.evaluate(() => {
      const name = document.querySelector('.name');
      return name.scrollWidth - name.clientWidth;
    });
    assert.ok(spill <= 1, `"${STRESS_NAME}" stays in its column at 1280 px${label} (${spill}px over)`);
  }
  // The link preview card takes the longer name too: the script stops when the name does not fit.
  runInCopy(stressCopy, join(stressCopy, 'scripts', 'build-social-card.mjs'));

  assert.deepEqual(errors, [], 'Pages run without script errors');
  console.log('Browser tests passed: opening sequence, project preview, language choice, project page, reduced motion, no JavaScript, phone layout and menu, 404 pages, a longer name and a hyphenated title.');
} finally {
  await browser.close();
  server.close();
  stressServer?.close();
  if (stressCopy) removeStressCopy(stressCopy);
}
