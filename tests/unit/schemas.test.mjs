import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkPerson, projectSchema } from '../../src/lib/schemas.js';

// What src/site.json holds today: a name and GitHub, the rest left empty.
const person = { name: 'reenji', github: 'https://github.com/reenji', email: '', linkedin: '', cv: '' };
const project = { title: 'Jarvis', summary: 'An assistant.', year: 2026, order: 1, stack: [], links: [], history: [] };

test('checkPerson accepts empty fields, full addresses and a résumé kept in public/', () => {
  assert.doesNotThrow(() => checkPerson(person));
  assert.doesNotThrow(() => checkPerson({ ...person, email: 'nome@exemplo.com', linkedin: 'https://www.linkedin.com/in/nome/', cv: '/curriculo.pdf' }));
  assert.doesNotThrow(() => checkPerson({ ...person, cv: 'https://example.com/cv.pdf' }));
});

test('checkPerson rejects a link written without https://, naming the field', () => {
  assert.throws(() => checkPerson({ ...person, linkedin: 'linkedin.com/in/nome' }), /linkedin.*https:\/\//s);
  assert.throws(() => checkPerson({ ...person, github: 'github.com/reenji' }), /github/);
});

test('checkPerson rejects links that are not web addresses or site files', () => {
  assert.throws(() => checkPerson({ ...person, github: 'javascript:alert(1)' }), /github/);
  // A bare file name would resolve against /en/ on the English page.
  assert.throws(() => checkPerson({ ...person, cv: 'curriculo.pdf' }), /cv/);
  assert.throws(() => checkPerson({ ...person, cv: '//example.com/cv.pdf' }), /cv/);
});

test('checkPerson rejects an email that is not just the address', () => {
  assert.throws(() => checkPerson({ ...person, email: 'mailto:nome@exemplo.com' }), /email/);
  assert.throws(() => checkPerson({ ...person, email: 'nome' }), /email/);
});

test('checkPerson needs a name to show', () => {
  assert.throws(() => checkPerson({ ...person, name: '  ' }), /name/);
});

test('a history entry with an unknown key fails and points at the quotes', () => {
  // What YAML makes of { date: "2026-11-23", text: Pedidos com Stripe e Pix, com conciliação }: the
  // text stops at the comma and the rest becomes a key with no value.
  const cut = { date: '2026-11-23', text: 'Pedidos com Stripe e Pix', 'com conciliação': null };
  const result = projectSchema.safeParse({ ...project, history: [cut] });
  assert.equal(result.success, false, 'the cut text is not accepted');
  assert.match(result.error.issues[0].message, /quotes/);
});

test('project links must be web addresses', () => {
  assert.equal(projectSchema.safeParse({ ...project, links: [{ label: 'Code', href: 'https://github.com/reenji/Argus' }] }).success, true);
  assert.equal(projectSchema.safeParse({ ...project, links: [{ label: 'Code', href: 'javascript:alert(1)' }] }).success, false);
});
