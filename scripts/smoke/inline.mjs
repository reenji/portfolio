import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { allHtml, read, root } from './helpers.mjs';

// The CSP allows no inline code: no inline styles anywhere, the bundled script on every page, and
// exactly one inline script, the same everywhere, allowed by its hash.
export default function checkInline() {
  const headers = read(join(root, '_headers'));
  const csp = headers.match(/Content-Security-Policy: (.+)/)?.[1] || '';
  assert.doesNotMatch(csp, /'unsafe-inline'/, 'The CSP allows no inline code');
  const bootstraps = new Set();
  for (const [path, html] of allHtml) {
    assert.doesNotMatch(html, /<style\b|\sstyle="/, `${path} has no inline styles`);
    assert.match(html, /<script type="module" src="\/_astro\/[^"]+\.js"><\/script>/, `${path} loads the bundled script`);
    const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
    assert.equal(inline.length, 1, `${path} has exactly one inline script`);
    const hash = `'sha256-${createHash('sha256').update(inline[0]).digest('base64')}'`;
    assert.ok(csp.includes(hash), `${path} inline script is allowed by its hash in the CSP: ${hash}`);
    bootstraps.add(inline[0]);
  }
  assert.equal(bootstraps.size, 1, 'Every page runs the same bootstrap script');
}
