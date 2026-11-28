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

  // Every skill group has an id, the same in both languages, and one is the languages (stack).
  const ids = (lang) => site.locales[lang].skills.groups.map((group) => group.id);
  for (const lang of ['pt-BR', 'en']) assert.ok(ids(lang).every((id) => typeof id === 'string' && /^[a-z-]+$/.test(id)), `Every ${lang} skill group has an id`);
  assert.deepEqual(ids('pt-BR'), ids('en'), 'Skill groups have the same ids in both languages');
  assert.ok(ids('pt-BR').includes('linguagens'), 'One skill group is the languages');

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
