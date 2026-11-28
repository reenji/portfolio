import assert from 'node:assert/strict';
import { join } from 'node:path';
import { attribute, decodeHtml, frontMatter, locales, page, read, site, slugs, text } from './helpers.mjs';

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
  // The terminal area holds the transcript and nothing else: the answers in the order a visitor
  // would type them, and none of the old editorial sections.
  for (const { lang } of locales) {
    const home = page(lang, '/').html;
    const area = home.slice(home.search(/<div\b[^>]*\bid="terminal"/), home.indexOf('</main>'));
    const order = transcript(name).map(([id]) => area.search(new RegExp(`<section\\b[^>]*\\bid="cmd-${id}"`)));
    assert.ok(order.every((at, index) => at >= 0 && (index === 0 || at > order[index - 1])), `${lang} terminal area holds the answers in transcript order`);
    for (const [label, pattern] of [['hero', /class="hero"/], ['work list', /\bid="trabalhos"/], ['about section', /\bid="sobre"/], ['technology band', /data-marquee/], ['skills section', /skills-section/]]) {
      assert.doesNotMatch(home, pattern, `${lang} home no longer has the ${label}`);
    }
    assert.doesNotMatch(home, /<footer class="contact"/, `${lang} home no longer has the contact footer`);
  }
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
    assert.ok(whoami.includes(`# ${ui.terminal.whoami.about} ${ui.about.text}`), `${lang} whoami puts the about text under its comment`);
  }

  // fetch: the git numbers behind the iris, then the projects and their published versions, each
  // a key and its value. No made-up numbers: they match the iris and the project files.
  for (const { lang, folder } of locales) {
    const home = page(lang, '/').html;
    const fetch = command(home, 'fetch');
    const value = (key) => fetch.match(new RegExp(`<div class="fetch-row" data-key="${key}">\\s*<dt>[^<]+</dt>\\s*<dd>([\\s\\S]*?)</dd>`))?.[1];
    const svg = home.match(/<svg\b[^>]*\bdata-iris\b[^>]*>/)[0];
    assert.equal(Number(value('commits')), Number(attribute(svg, /<svg\b[^>]*>/, 'data-commits')), `${lang} fetch counts the commits the iris draws`);
    assert.equal(Number(value('changes')), Number(attribute(svg, /<svg\b[^>]*>/, 'data-changes')), `${lang} fetch counts the changes the iris draws`);
    const dates = ['first', 'last'].map((key) => value(key)?.match(/<time datetime="(\d{4}-\d{2}-\d{2})">/)?.[1]);
    assert.ok(dates[0] && dates[1] && dates[0] <= dates[1], `${lang} fetch shows the first and last commit dates, in order (${dates})`);
    assert.equal(Number(value('projects')), slugs.length, `${lang} fetch counts the projects`);
    const releases = slugs.reduce((total, slug) => {
      const head = read(join('src', 'content', 'projects', folder, `${slug}.md`)).match(/^---\n([\s\S]*?)\n---/)[1];
      return total + (head.match(/\bversion:\s*\S/g) ?? []).length;
    }, 0);
    assert.equal(Number(value('releases')), releases, `${lang} fetch counts the published versions in the project files`);
    for (const key of ['commits', 'changes', 'first', 'last', 'projects', 'releases']) {
      const label = fetch.match(new RegExp(`<div class="fetch-row" data-key="${key}">\\s*<dt>([^<]+)</dt>`))?.[1];
      assert.equal(decodeHtml(label ?? ''), site.locales[lang].fetch[key], `${lang} fetch labels ${key}`);
    }
  }

  // ls projetos/: every project, by its title, linking to its page in the same language.
  for (const { lang, prefix, folder } of locales) {
    const listing = command(page(lang, '/').html, 'projetos');
    for (const slug of slugs) {
      const link = listing.match(new RegExp(`<a\\b[^>]*href="${prefix}/projetos/${slug}/"[^>]*>([\\s\\S]*?)</a>`))?.[1];
      assert.ok(link, `${lang} project listing links to ${slug}`);
      assert.ok(text(link).includes(frontMatter(folder, slug).title), `${lang} project listing names ${slug} by its title`);
    }
    // It ends like ls: how many, and how to open one.
    const copy = site.locales[lang].terminal.projetos;
    assert.ok(text(listing).includes(copy.count.replace('{n}', slugs.length)), `${lang} project listing counts the projects`);
    assert.ok(text(listing).includes(copy.hint), `${lang} project listing says how to open one`);
  }

  // cat projetos/<slug>.md: the summary, the facts (year, status, stack, links), the git log of
  // its history, and a link to the project page.
  for (const { lang, prefix, folder } of locales) {
    const home = page(lang, '/').html;
    for (const slug of slugs) {
      const cat = command(home, `cat-${slug}`);
      const head = read(join('src', 'content', 'projects', folder, `${slug}.md`)).match(/^---\n([\s\S]*?)\n---/)[1];
      const field = (name) => head.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim();
      const { summary, hasHistory } = frontMatter(folder, slug);
      assert.ok(text(cat).includes(summary), `${lang} cat ${slug} prints the summary`);
      const fact = (key) => cat.match(new RegExp(`<div class="cat-fact" data-key="${key}">\\s*<dt>[^<]+</dt>\\s*<dd>([\\s\\S]*?)</dd>`))?.[1];
      assert.equal(text(fact('year') ?? '').trim(), field('year'), `${lang} cat ${slug} gives the year`);
      for (const key of ['year', 'status', 'stack', 'links']) {
        const label = cat.match(new RegExp(`<div class="cat-fact" data-key="${key}">\\s*<dt>([^<]+)</dt>`))?.[1];
        if (label) assert.equal(decodeHtml(label), site.locales[lang].terminal.cat[key], `${lang} cat labels ${key}`);
      }
      if (field('status')) assert.equal(text(fact('status') ?? '').trim(), field('status'), `${lang} cat ${slug} gives the status`);
      const stack = field('stack')?.replace(/^\[|\]$/g, '').split(',').map((item) => item.trim()) ?? [];
      for (const item of stack) assert.ok(text(fact('stack') ?? '').includes(item), `${lang} cat ${slug} lists ${item} in the stack`);
      const hrefs = [...head.matchAll(/^\s+href:\s*(\S+)$/gm)].map((match) => match[1]);
      for (const href of hrefs) assert.ok((fact('links') ?? '').includes(`href="${href}"`), `${lang} cat ${slug} links to ${href}`);
      assert.equal(/<ol class="log">/.test(cat), hasHistory, `${lang} cat ${slug} prints the git log of its history when it has one`);
      assert.match(cat, new RegExp(`<a\\b[^>]*href="${prefix}/projetos/${slug}/"`), `${lang} cat ${slug} links to the project page`);
    }
  }

  // stack: the languages group first, then every other group under its title, each item listed.
  for (const { lang } of locales) {
    const stack = text(command(page(lang, '/').html, 'stack'));
    const groups = site.locales[lang].skills.groups;
    const languages = groups.find(({ id }) => id === 'linguagens');
    const order = [languages, ...groups.filter((group) => group !== languages)];
    let from = 0;
    for (const group of order) {
      const at = stack.indexOf(group.title, from);
      assert.ok(at >= from, `${lang} stack prints ${group.title} in order`);
      for (const item of group.items) assert.ok(stack.includes(item), `${lang} stack lists ${item}`);
      from = at + group.title.length;
    }
    // Each part opens with a comment naming the flag that shows it alone.
    const copy = site.locales[lang].stack;
    assert.ok(stack.indexOf(`# ${copy.languages}`) >= 0 && stack.indexOf(`# ${copy.languages}`) < stack.indexOf(`# ${copy.tools}`), `${lang} stack names its two parts in order`);
  }

  // ls links/: one row per contact that is filled in src/site.json, none for an empty one.
  const contacts = { email: (value) => `mailto:${value}`, github: (value) => value, linkedin: (value) => value, cv: (value) => value };
  for (const { lang } of locales) {
    const links = command(page(lang, '/').html, 'links');
    for (const [key, href] of Object.entries(contacts)) {
      const value = site.person[key];
      const row = links.match(new RegExp(`<li class="link-row" data-key="${key}">([\\s\\S]*?)</li>`))?.[1];
      if (value) assert.ok(row?.includes(`href="${href(value)}"`), `${lang} ls links/ links to the ${key}`);
      if (value) assert.equal(text(row.match(/<span class="link-key">([^<]*)<\/span>/)?.[1] ?? ''), site.locales[lang].links[key], `${lang} ls links/ labels the ${key}`);
      else assert.equal(row, undefined, `${lang} ls links/ leaves out the empty ${key}`);
    }
  }

  // help: every command, those with an answer on the page as a link to it that the terminal can
  // run (data-run); the theme, language and clear commands by name.
  const runs = [['help', 'help'], ['whoami', 'whoami'], ['fetch', `fetch ${name}`], ['projetos', 'ls projetos/'], ['stack', 'stack'], ['links', 'ls links/']];
  for (const { lang } of locales) {
    const help = command(page(lang, '/').html, 'help');
    for (const [id, input] of runs) {
      assert.match(help, new RegExp(`<a\\b(?=[^>]*\\bdata-run="${input}")(?=[^>]*\\bhref="#cmd-${id}")[^>]*>`), `${lang} help links ${input} to its answer`);
    }
    for (const word of ['cat', 'tema', 'lang', 'clear']) assert.ok(text(help).includes(word), `${lang} help names ${word}`);
    // Each command says what it does, in the page's language.
    for (const [key, description] of Object.entries(site.locales[lang].help)) {
      const row = help.match(new RegExp(`<div class="help-row" data-key="${key}">([\\s\\S]*?)</div>`))?.[1];
      assert.equal(text(row?.match(/<dd>([\s\S]*?)<\/dd>/)?.[1] ?? '').trim(), description, `${lang} help describes ${key}`);
    }
  }
}
