// Site identity constants shared by the head manager and structured data.
// SITE_URL is the public origin used in canonical URLs, og:url and JSON-LD;
// set VITE_SITE_URL at build time to change it (same variable the prerender
// script and the server read). Default: the live domain.
export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || "https://pakclaytiles.com").replace(/\/+$/, "")
export const SITE_NAME = "Pak Clay Tiles"

// Per-site SEO (scripts/sql/2026-12-19-per-site-seo.sql). Several storefronts
// share one catalogue; SITE_KEY picks this site's blog posts and product copy.
// pakclay.com is the base site: a product with no copy of its own here points
// its canonical tag at the pakclay.com page instead of competing with it.
export const SITE_KEY = ((import.meta.env.VITE_SITE_KEY as string | undefined) || "pakclaytiles").trim()
export const BASE_SITE_KEY = "pakclay"
export const BASE_SITE_URL = "https://pakclay.com"
