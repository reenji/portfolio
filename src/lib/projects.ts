import { getCollection, type CollectionEntry } from "astro:content";
import type { Locale } from "../i18n/paths";

export type Project = {
  slug: string;
  entry: CollectionEntry<"projects">;
  data: CollectionEntry<"projects">["data"];
};

// Each language has its own folder under src/content/projects; ids look like "pt-br/jarvis".
const folders: Record<Locale, string> = { "pt-BR": "pt-br", en: "en" };

// The projects of one language, in the order their files ask for.
export async function projectsFor(lang: Locale): Promise<Project[]> {
  const prefix = `${folders[lang]}/`;
  const entries = await getCollection("projects", (entry) => entry.id.startsWith(prefix));
  return entries
    .map((entry) => ({ slug: entry.id.slice(prefix.length), entry, data: entry.data }))
    .sort((a, b) => a.data.order - b.data.order || a.slug.localeCompare(b.slug));
}
