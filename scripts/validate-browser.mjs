import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { desktop, overflowPast, root, serve, site, slugs, startBrowser } from './browser/harness.mjs';
import answers from './browser/answers.mjs';
import desk from './browser/desk.mjs';
import face from './browser/face.mjs';
import intro from './browser/intro.mjs';
import language from './browser/language.mjs';
import notFound from './browser/notfound.mjs';
import opening from './browser/opening.mjs';
import phone from './browser/phone.mjs';
import print from './browser/print.mjs';
import project from './browser/project.mjs';
import still from './browser/still.mjs';
import stress from './browser/stress.mjs';
import terminal from './browser/terminal.mjs';
import theme from './browser/theme.mjs';
import topbar from './browser/topbar.mjs';
import type from './browser/type.mjs';

// Runs the built pages in a real browser: the smoke test reads HTML, this one runs the scripts.
// Each area of the site has its own file in scripts/browser/; they share one browser and one
// server, and every page they open reports its script errors here.
assert.ok(existsSync(join(root, 'index.html')), 'Run npm run build before test:browser');
const server = await serve(root);
const base = `http://127.0.0.1:${server.address().port}`;
const { browser, errors, open } = await startBrowser();
const ctx = { base, open, overflowPast, site, slugs, desktop };

try {
  await theme(ctx);
  await type(ctx);
  await topbar(ctx);
  await desk(ctx);
  await face(ctx);
  await intro(ctx);
  await answers(ctx);
  await terminal(ctx);
  await language(ctx);
  await opening(ctx);
  await project(ctx);
  await still(ctx);
  await print(ctx);
  await phone(ctx);
  await notFound(ctx);
  await stress(ctx);

  assert.deepEqual(errors, [], 'Pages run without script errors');
  console.log('Browser tests passed: opening sequence, project preview, language choice, project page, reduced motion, no JavaScript, phone layout, the top bar, 404 pages, a longer name and a hyphenated title.');
} finally {
  await browser.close();
  server.close();
}
