import assert from 'node:assert/strict';
import { decodeHtml, locales, page, site, slugs, text } from './helpers.mjs';

// One command's output on the home: section.cmd#cmd-<id>, up to its closing tag.
export function command(html, id) {
  const start = html.search(new RegExp(`<section\\b[^>]*\\bid="cmd-${id}"`));
  if (start < 0) return null;
  return html.slice(start, html.indexOf('</section>', start) + '</section>'.length);
}

// The commands the home answers in its HTML, with what each one was typed as.
export const transcript = (name) => [
  ['whoami', 'whoami'],
  ['fetch', `fetch ${name}`],
  ['projetos', 'ls projetos/'],
  ...slugs.map((slug) => [`cat-${slug}`, `cat projetos/${slug}.md`]),
  ['stack', 'stack'],
  ['links', 'ls links/'],
  ['help', 'help'],
];

// Every answer of the terminal is in the HTML, as a section titled by the command line that
// produced it: the prompt, then the command.
export default function checkTerminal() {
  const { name } = site.person;
  for (const { lang } of locales) {
    const home = page(lang, '/').html;
    for (const [id, input] of transcript(name)) {
      const section = command(home, id);
      assert.ok(section, `${lang} home has the ${id} output`);
      assert.match(section, new RegExp(`^<section\\b(?=[^>]*\\bclass="cmd")(?=[^>]*\\bdata-cmd="${id}")(?=[^>]*\\baria-labelledby="cmd-${id}-title")`), `${lang} ${id} output is a labelled command section`);
      const line = section.match(new RegExp(`<h2 class="cmd-line" id="cmd-${id}-title">([\\s\\S]*?)</h2>`))?.[1];
      assert.ok(line, `${lang} ${id} output opens with its command line`);
      assert.equal(text(line.match(/<span class="cmd-prompt"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? '').trim(), `${name}@dev ~`, `${lang} ${id} command line starts with the prompt`);
      assert.equal(decodeHtml(line.match(/<code class="cmd-input"[^>]*>([\s\S]*?)<\/code>/)?.[1] ?? ''), input, `${lang} ${id} command line shows: ${input}`);
    }
  }

  // whoami: the name, the role, the introduction and the "about me" text.
  for (const { lang } of locales) {
    const ui = site.locales[lang];
    const whoami = text(command(page(lang, '/').html, 'whoami'));
    for (const copy of [name, ui.hero.role, ui.hero.intro, ui.about.text]) assert.ok(whoami.includes(copy), `${lang} whoami prints: ${copy}`);
    // The "about me" text comes under a comment line, as in a shell script.
    if (lang === 'en') continue;
    assert.ok(whoami.includes(`# ${ui.terminal.whoami.about} ${ui.about.text}`), `${lang} whoami puts the about text under its comment`);
  }
}
