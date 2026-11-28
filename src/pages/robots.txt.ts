import { SITE_URL } from "../site-config";

export function GET(): Response {
  const body = ["User-agent: *", "Allow: /", `Sitemap: ${new URL("/sitemap.xml", `${SITE_URL}/`)}`, ""].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
