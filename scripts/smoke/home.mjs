import assert from 'node:assert/strict';
import { attribute, decodeHtml, locales, page, site, text } from './helpers.mjs';

// The home as a broadsheet: the name as the only h1, then the five chapters in order, each named
// in the masthead's contents. The ledger counts the same commits and changes the iris draws, the
// crafts list every skill group, and correspondence shows only the contacts that are filled in.
const CHAPTERS = [['autor', 'about'], ['obras', 'works'], ['registro', 'ledger'], ['oficios', 'crafts'], ['correspondencia', 'letters']];

export default function checkHome() {
  for (const { lang } of locales) {
    const home = page(lang, '/').html;
    const ui = site.locales[lang];

    const h1s = [...home.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
    assert.equal(h1s.length, 1, `${lang} home has one h1`);
    assert.equal(text(h1s[0][1]).trim(), site.person.name, `${lang} home is headed by the name`);
    assert.ok(text(home).includes(ui.home.overline) && text(home).includes(ui.hero.role), `${lang} masthead shows the overline and the role`);

    const order = CHAPTERS.map(([id]) => home.search(new RegExp(`<section\\b[^>]*\\bid="${id}"`)));
    assert.ok(order.every((at, index) => at >= 0 && (index === 0 || at > order[index - 1])), `${lang} home has its chapters in order`);
    for (const [id, key] of CHAPTERS) {
      const title = home.match(new RegExp(`<h2\\b[^>]*\\bid="${id}-title"[^>]*>([\\s\\S]*?)</h2>`))?.[1];
      assert.ok(title && text(title).includes(ui.home.sections[key]), `${lang} chapter ${id} is titled`);
      const nav = home.match(/<nav class="masthead-nav"[\s\S]*?<\/nav>/)?.[0] ?? '';
      assert.match(nav, new RegExp(`href="#${id}"`), `${lang} masthead links to ${id}`);
    }

    const svg = home.match(/<svg\b[^>]*\bdata-iris\b[^>]*>/)[0];
    const ledger = (key) => decodeHtml(home.match(new RegExp(`data-key="${key}"[^>]*>\\s*<dt>[^<]*</dt>\\s*<dd>(?:<time[^>]*>)?([^<]*)`))?.[1] ?? '').trim();
    assert.equal(Number(ledger('commits')), Number(attribute(svg, /<svg\b[^>]*>/, 'data-commits')), `${lang} ledger counts the commits the iris draws`);
    assert.equal(Number(ledger('changes')), Number(attribute(svg, /<svg\b[^>]*>/, 'data-changes')), `${lang} ledger counts the changes the iris draws`);
    for (const key of ['first', 'last', 'projects', 'releases']) assert.ok(ledger(key), `${lang} ledger fills in ${key}`);

    for (const group of ui.skills.groups) {
      const block = home.match(new RegExp(`<div class="craft" data-group="${group.id}">[\\s\\S]*?</div>`))?.[0] ?? '';
      assert.ok(block && group.items.every((item) => text(block).includes(item)), `${lang} crafts list the ${group.id} group`);
    }

    const letters = [...home.matchAll(/<li class="letter" data-key="([^"]+)"/g)].map((match) => match[1]);
    const filled = ['email', 'github', 'linkedin', 'cv'].filter((key) => site.person[key]);
    assert.deepEqual(letters, filled, `${lang} correspondence shows exactly the filled-in contacts`);
  }
}
