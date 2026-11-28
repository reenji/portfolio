import site from "../site.json";
import { checkPerson } from "../lib/schemas.js";
import type { Locale } from "./paths";

export type Copy = (typeof site.locales)["pt-BR"];

// Interface copy for one language; both languages have the same keys (the smoke test checks).
export function copyFor(lang: Locale): Copy {
  return site.locales[lang];
}

// Name and links, checked when the site is built: a link that would not work stops the build.
// An empty email, LinkedIn or résumé is left out of the page.
checkPerson(site.person);
export const person = site.person;
export const tools = site.tools;
