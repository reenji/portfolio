// Public origin used in canonical, Open Graph, hreflang and sitemap URLs. The default matches the
// Cloudflare Pages project in wrangler.toml; set PUBLIC_SITE_URL when the domain changes.
export const SITE_URL = (import.meta.env.PUBLIC_SITE_URL?.trim() || "https://reenji.pages.dev").replace(/\/+$/, "");
