// Shared pieces of the browser tests: a static server for a built site, a browser whose pages
// collect script errors, the phone overflow measure and the stress copy of the site.
import { execFileSync } from 'node:child_process';
import {
  cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright';

export const root = resolve('dist');
export const site = JSON.parse(readFileSync(resolve('src', 'site.json'), 'utf8'));
export const slugs = readdirSync(resolve('src', 'content', 'projects', 'pt-br')).filter((file) => file.endsWith('.md')).map((file) => file.slice(0, -3));
export const desktop = { viewport: { width: 1440, height: 900 } };

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.txt': 'text/plain', '.xml': 'application/xml',
};

export function serve(dir) {
  const server = createServer((request, response) => {
    let path = join(dir, decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
    if (!path.startsWith(dir)) path = join(dir, '404.html');
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!existsSync(path)) {
      response.writeHead(404, { 'content-type': types['.html'] });
      response.end(readFileSync(join(dir, '404.html')));
      return;
    }
    response.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
    response.end(readFileSync(path));
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}

// One browser for the whole run. Every page it opens reports its script errors into `errors`.
export async function startBrowser() {
  const browser = await chromium.launch();
  const errors = [];
  // Pages open as a returning visitor of the session, who has seen the opening: it would cover
  // what the other checks look at. The opening's own checks ask for it with { intro: true }.
  async function open(options = {}, { intro = false } = {}) {
    const context = await browser.newContext(options);
    if (!intro) await context.addInitScript(() => {
      try { sessionStorage.setItem('intro-vista', '1'); } catch {}
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`));
    return page;
  }
  return { browser, errors, open };
}

// How far a page runs past a phone's width. On a phone (isMobile), Chromium widens the layout
// viewport to fit whatever overflows, so innerWidth grows with the page: compare with the width
// the phone was given instead.
export const overflowPast = (page, width) => page.evaluate((width) => Math.max(document.documentElement.scrollWidth, window.innerWidth) - width, width);

// A copy of the site with what the owner is asked to change next: a real, longer name, and a
// project whose title can only wrap at its hyphens. Built and served beside the real build.
export const STRESS_NAME = 'Maximiliano Vasconcelos';

export function runInCopy(copy, script, ...args) {
  try {
    execFileSync(process.execPath, [script, ...args], { cwd: copy, stdio: 'pipe' });
  } catch (error) {
    throw new Error(`${script} failed in the stress copy:\n${error.stdout}${error.stderr}`);
  }
}

export function buildStressCopy() {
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

export function removeStressCopy(copy) {
  // The dependency links go first, so nothing can follow them into the real node_modules.
  const modules = join(copy, 'node_modules');
  for (const entry of existsSync(modules) ? readdirSync(modules) : []) {
    if (lstatSync(join(modules, entry)).isSymbolicLink()) unlinkSync(join(modules, entry));
  }
  rmSync(copy, { recursive: true, force: true });
}
