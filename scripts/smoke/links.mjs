import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { allHtml, decodeHtml, pages, read, root, site } from './helpers.mjs';

const ids = (html) => new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));

// Every internal link reaches a page or a section that exists and stays in its language; no link
// is empty, and contact links appear only for what is filled in. Returns the in-page anchors seen.
export default function checkLinks() {
  let anchors = 0;
  for (const entry of pages) {
    for (const match of entry.html.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/g)) {
      const href = decodeHtml(match[1]);
      if (/^(https?:|mailto:|tel:)/.test(href)) continue;
      const [pathname, fragment] = href.split('#');
      if (!pathname) {
        assert.ok(ids(entry.html).has(fragment), `${entry.path} anchor target exists: ${href}`);
        anchors += 1;
        continue;
      }
      const target = pathname.endsWith('/') ? join(root, pathname.slice(1), 'index.html') : join(root, pathname.slice(1));
      assert.ok(target.startsWith(root) && existsSync(target), `${entry.path} links to an existing page: ${href}`);
      if (fragment) assert.ok(ids(read(target)).has(fragment), `${entry.path} links to an existing section: ${href}`);
      if (pathname.endsWith('/') && !/\bdata-lang="/.test(match[0])) {
        assert.equal(pathname.startsWith('/en/'), entry.lang === 'en', `${entry.path} links stay in its language: ${href}`);
      }
    }
  }
  assert.ok(anchors > 0, 'At least one in-page anchor was checked');

  for (const [path, html] of allHtml) {
    assert.doesNotMatch(html, /\shref=""/, `${path} has no empty link`);
    if (!site.person.email) assert.doesNotMatch(html, /mailto:/, `${path} shows no email link while none is set`);
    if (!site.person.linkedin) assert.doesNotMatch(html, /linkedin\.com/, `${path} shows no LinkedIn link while none is set`);
  }
  return anchors;
}
