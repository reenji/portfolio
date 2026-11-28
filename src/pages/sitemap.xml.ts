import { locales, localePath, type Locale } from "../i18n/paths";
import { projectsFor } from "../lib/projects";
import { SITE_URL } from "../site-config";

function escapeXml(value: string): string {
  const entities: Record<string, string> = { "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" };
  return value.replace(/[<>&'"]/g, (character) => entities[character]);
}

const absoluteUrl = (locale: Locale, path: string) => escapeXml(new URL(localePath(locale, path), `${SITE_URL}/`).toString());

export async function GET(): Promise<Response> {
  // Every project exists in both languages with the same slug (the smoke test checks).
  const paths = ["/", ...(await projectsFor("pt-BR")).map(({ slug }) => `/projetos/${slug}/`)];
  const entries = paths.flatMap((path) =>
    locales.map((locale) => {
      const alternates = locales
        .map((alternate) => `<xhtml:link rel="alternate" hreflang="${alternate}" href="${absoluteUrl(alternate, path)}" />`)
        .join("");
      return `<url><loc>${absoluteUrl(locale, path)}</loc>${alternates}<xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl("en", path)}" /></url>`;
    }),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join("")}</urlset>`,
    { headers: { "content-type": "application/xml; charset=utf-8" } },
  );
}
