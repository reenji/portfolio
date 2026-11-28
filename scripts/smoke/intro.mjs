import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { decodeHtml, locales, page, read, site } from './helpers.mjs';

// How many lines of src/lib/iris.js the opening's editor shows.
export const INTRO_LINES = 24;

// The opening: an editor with this repository's own iris.js, hidden until the page script runs
// it, and hidden from screen readers, who get the page itself.
export default function checkIntro() {
  const source = read(resolve('src', 'lib', 'iris.js')).split('\n').slice(0, INTRO_LINES);
  for (const { lang } of locales) {
    const home = page(lang, '/').html;
    const intro = home.match(/<div\b(?=[^>]*\bclass="intro")(?=[^>]*\bdata-intro\b)(?=[^>]*\baria-hidden="true")(?=[^>]*\bhidden\b)[^>]*>[\s\S]*?<!-- \/intro -->/)?.[0];
    assert.ok(intro, `${lang} home has the hidden opening`);
    const rows = [...intro.matchAll(/<li class="intro-line"><span class="intro-number">(\d+)<\/span><code>([\s\S]*?)<\/code><\/li>/g)];
    assert.equal(rows.length, INTRO_LINES, `${lang} opening shows the first ${INTRO_LINES} lines of iris.js`);
    rows.forEach(([, number, code], index) => {
      assert.equal(Number(number), index + 1, `${lang} opening numbers line ${index + 1}`);
      assert.equal(decodeHtml(code.replace(/<[^>]+>/g, '')), source[index], `${lang} opening shows line ${index + 1} as written`);
    });
    // The editor's status line: the mode, the file and the cursor's line and column.
    const status = intro.match(/<p class="intro-status">([\s\S]*?)<\/p>/)?.[1] ?? '';
    assert.deepEqual(['intro-mode', 'intro-file', 'intro-position'].map((name) => decodeHtml(status.match(new RegExp(`<span class="${name}">([^<]*)</span>`))?.[1] ?? '')), ['NORMAL', 'src/lib/iris.js', '1:1'], `${lang} opening has the editor's status line`);
    // Under it, the command line with the command the opening types: run iris.js.
    assert.equal(decodeHtml(intro.match(/<p class="intro-command"><code class="intro-typed">([^<]*)<\/code><\/p>/)?.[1] ?? ''), ':!node iris.js', `${lang} opening has its command line`);
  }

  // The skip button says what it does in the page's language.
  for (const { lang } of locales) {
    if (lang === 'en') continue;
    const label = page(lang, '/').html.match(/<button class="intro-skip"[^>]*>([^<]*)<\/button>/)?.[1];
    assert.equal(decodeHtml(label ?? '').trim(), site.locales[lang].intro.skip, `${lang} skip button is labelled`);
  }
}
