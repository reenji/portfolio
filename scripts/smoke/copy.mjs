import assert from 'node:assert/strict';
import { locales, page, site, text } from './helpers.mjs';

function keyPaths(value, prefix = '') {
  if (Array.isArray(value)) return value.flatMap((item, index) => keyPaths(item, `${prefix}[${index}]`));
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => keyPaths(item, prefix ? `${prefix}.${key}` : key));
  }
  return [prefix];
}

// Portuguese and English copy have the same keys, and each home shows its own copy.
export default function checkCopy() {
  assert.deepEqual(keyPaths(site.locales['pt-BR']).sort(), keyPaths(site.locales.en).sort(), 'Portuguese and English copy have the same keys and list entries');

  for (const { lang } of locales) {
    const home = page(lang, '/').html;
    const ui = site.locales[lang];
    const homeText = text(home);
    for (const id of ['trabalhos', 'sobre', 'contato']) assert.match(home, new RegExp(`\\bid="${id}"`), `${lang} home has #${id}`);
    for (const copy of [site.person.name, ui.hero.role, ui.hero.intro, ui.about.text, ui.works.title, ui.skills.title]) {
      assert.ok(homeText.includes(copy), `${lang} home shows: ${copy}`);
    }
  }
}
