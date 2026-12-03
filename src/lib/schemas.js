// What the owner writes by hand: the person in src/site.json and the head of each project file.
// Both are checked at build time, so a typo stops the build with a message.
import { z } from 'astro/zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use YYYY-MM-DD, in quotes');
// Links leave the site, so they must be full web addresses: "linkedin.com/in/x" would become a
// relative link that 404s, and other schemes have no place in a portfolio.
const webAddress = z.url({ protocol: /^https?$/, error: 'use a full address that starts with https://' });

// One Markdown file per project and language: src/content/projects/pt-br/<slug>.md and
// src/content/projects/en/<slug>.md. The body is the "What it is" text of the project page.
export const projectSchema = z
  .object({
    title: z.string().min(1),
    summary: z.string().min(1),
    year: z.number().int(),
    // Position in the list on the home page, smallest first.
    order: z.number().int(),
    status: z.string().optional(),
    // An image under public/projects/, with its description for screen readers.
    cover: z.string().startsWith('/projects/').optional(),
    coverAlt: z.string().optional(),
    // Who the cover belongs to, shown under it, e.g. "Foto: Rokid" for a maker's product photo.
    coverCredit: z.string().optional(),
    stack: z.array(z.string()).default([]),
    links: z.array(z.object({ label: z.string().min(1), href: webAddress })).default([]),
    // Newest first. A version, a text, or both. Strict: inside { }, an unquoted comma ends the
    // text and YAML turns the rest into a key of its own, which would vanish without a word.
    history: z
      .array(
        z
          .strictObject(
            { date: isoDate, version: z.string().optional(), text: z.string().optional() },
            {
              error: (issue) =>
                issue.code === 'unrecognized_keys'
                  ? `unknown key ${issue.keys.map((key) => JSON.stringify(key)).join(', ')}: a text with a comma goes in quotes`
                  : undefined,
            },
          )
          .refine((entry) => entry.version || entry.text, 'a history entry needs a version or a text'),
      )
      .default([]),
  })
  .refine((project) => !project.cover || project.coverAlt, 'a cover needs coverAlt');

// The person in src/site.json. An empty email, LinkedIn or résumé is allowed (it is left out of
// the page); anything else must be usable as it is written. Throws one message listing every
// field to fix.
export function checkPerson(person) {
  const isWeb = (value) => webAddress.safeParse(value).success;
  // A file in public/, such as /curriculo.pdf. Not //host, which would leave the site.
  const isSiteFile = (value) => /^\/(?!\/)\S+$/.test(value);
  const rules = [
    ['name', (value) => value.trim() !== '', 'write the name to show'],
    ['github', isWeb, 'use the full address, starting with https://'],
    ['linkedin', isWeb, 'use the full address, starting with https://'],
    ['email', (value) => z.email().safeParse(value).success, 'write only the address, like nome@exemplo.com'],
    ['cv', (value) => isWeb(value) || isSiteFile(value), 'use a full https:// address, or a file in public/ written as /curriculo.pdf'],
  ];
  const problems = rules
    .filter(([field, valid]) => {
      const value = person[field] ?? '';
      return field === 'name' ? !valid(value) : value !== '' && !valid(value);
    })
    .map(([field, , message]) => `${field}: ${message} (now ${JSON.stringify(person[field] ?? '')})`);
  if (problems.length) throw new Error(`src/site.json, person:\n- ${problems.join('\n- ')}`);
  return person;
}
