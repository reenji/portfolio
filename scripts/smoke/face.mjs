import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { attribute, decodeHtml, locales, page, root, site } from './helpers.mjs';

// The face area of the home: a canvas the script draws on, the still face for pages without it,
// with its alt text, and the eye frame over the eye, hidden from screen readers.
export default function checkFace() {
  assert.ok(existsSync(join(root, 'rosto.svg')), 'The still face ships with the site');
  assert.ok(!existsSync(join(root, 'foto.webp')) && !existsSync(join(root, 'rosto', 'foto.webp')), 'The photo never ships');
  for (const { lang } of locales) {
    const home = page(lang, '/').html;
    const figure = home.match(/<figure\b(?=[^>]*\bclass="face")(?=[^>]*\bdata-region="face")[^>]*>[\s\S]*?<\/figure>/)?.[0];
    assert.ok(figure, `${lang} home has the face area`);
    assert.match(figure, /<canvas\b[^>]*\bdata-face-canvas\b/, `${lang} face has a canvas to draw on`);
    const still = figure.match(/<img\b[^>]*\bclass="face-still"[^>]*>/)?.[0];
    assert.equal(attribute(still ?? '', /<img\b[^>]*>/, 'src'), '/rosto.svg', `${lang} face has the still image`);
    assert.ok(attribute(still ?? '', /<img\b[^>]*>/, 'alt'), `${lang} still face has alt text`);
    {
      const copy = site.locales[lang].face;
      assert.equal(attribute(still, /<img\b[^>]*>/, 'alt'), copy.alt, `${lang} still face describes itself`);
      assert.equal(decodeHtml(figure.match(/<figcaption class="face-caption">([\s\S]*?)<\/figcaption>/)?.[1] ?? '').trim(), copy.caption, `${lang} face has its caption`);
    }
    assert.match(figure, /<div class="face-hud" aria-hidden="true">[\s\S]*class="face-eye"/, `${lang} face has the eye frame, hidden from screen readers`);
  }

  // The readouts beside the eye are labelled in the page's language.
  for (const { lang } of locales) {
    if (lang === 'en') continue;
    const label = page(lang, '/').html.match(/<span class="face-readout-label">([^<]*)<\/span>/)?.[1];
    assert.equal(decodeHtml(label ?? ''), site.locales[lang].face.pointer, `${lang} readouts are labelled`);
  }
}
