import { readFileSync } from "node:fs"
import { stat } from "node:fs/promises"
import path from "node:path"
import type { NextFunction, Request, Response } from "express"
import { BASE_SITE_KEY, BASE_SITE_URL, getSiteKey, getSiteUrl } from "./site.js"
import { facetCounts } from "./facet-index.js"
import { parseFacetPath } from "../../src/lib/facets.js"

// Serves every HTML page (everything that is not a real static file such as
// /assets/*, fonts or icons) with correct crawler-facing semantics:
//
//  * ONE canonical URL per page, WITHOUT a trailing slash (what React Router,
//    the sitemap and the canonical <link> all use). `/products/` and
//    `/products/index.html` 301 to it; previously every page 301-redirected the
//    OTHER way (express.static's directory redirect), so the canonical tag,
//    the sitemap and the URL Google fetched all disagreed.
//  * Prerendered pages (dist/<route>/index.html, written at build time) are
//    served directly at their canonical URL with a 200.
//  * A product/category/blog URL that is not prerendered (e.g. added in the
//    admin after the last build) is checked against live Supabase data: real
//    -> the clean SPA shell with a per-URL canonical (200); unknown -> a real
//    404 (it used to be a 200 "soft 404" showing the homepage). If Supabase
//    cannot be reached the request FAILS OPEN (200) so an outage can never
//    make valid pages 404.
//  * Anything else is a real 404. /admin/* and /search are noindex.

type Kind = "products" | "categories" | "blog"

// Every fixed route in src/App.tsx (keep in sync with scripts/prerender.mjs).
const STATIC_ROUTES = new Set([
  "/about",
  "/categories",
  "/tiles",
  "/search",
  "/new-arrivals",
  "/best-sellers",
  "/videos",
  "/downloads",
  "/blog",
  "/contact",
  "/tile-calculator",
])

const TABLE: Record<Kind, { table: string; extra: string }> = {
  products: { table: "products", extra: "" },
  categories: { table: "categories", extra: "" },
  // Per-site SEO: a post exists on this site only when it is this site's post.
  blog: { table: "blog_posts", extra: `&status=eq.published&site_key=eq.${encodeURIComponent(getSiteKey())}` },
}

const POSITIVE_TTL_MS = 10 * 60 * 1000
const NEGATIVE_TTL_MS = 2 * 60 * 1000
const cache = new Map<string, { exists: boolean; expires: number }>()

/** true = exists, false = definitely not found, null = could not determine (fail open). */
async function slugExists(kind: Kind, slug: string): Promise<boolean | null> {
  const key = `${kind}:${slug}`
  const hit = cache.get(key)
  if (hit && hit.expires > Date.now()) return hit.exists

  const base = process.env.VITE_SUPABASE_URL
  const anonKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!base || !anonKey) return null
  const { table, extra } = TABLE[kind]
  try {
    const res = await fetch(`${base}/rest/v1/${table}?select=id&slug=eq.${encodeURIComponent(slug)}${extra}&limit=1`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) return null
    const rows = (await res.json()) as unknown[]
    const exists = Array.isArray(rows) && rows.length > 0
    cache.set(key, { exists, expires: Date.now() + (exists ? POSITIVE_TTL_MS : NEGATIVE_TTL_MS) })
    return exists
  } catch {
    return null
  }
}

/**
 * Per-site SEO: does this site have its own copy of the product? Without it
 * the page shares pakclay.com's text, so its canonical points there. Any
 * error (e.g. the migration has not run yet) counts as "no own copy".
 */
const ownCopyCache = new Map<string, { own: boolean; expires: number }>()
async function hasOwnProductCopy(slug: string): Promise<boolean> {
  if (getSiteKey() === BASE_SITE_KEY) return true
  const hit = ownCopyCache.get(slug)
  if (hit && hit.expires > Date.now()) return hit.own
  const base = process.env.VITE_SUPABASE_URL
  const anonKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!base || !anonKey) return false
  let own = false
  try {
    const url =
      `${base}/rest/v1/product_site_content?select=description,products!inner(slug)` +
      `&products.slug=eq.${encodeURIComponent(slug)}&site_key=eq.${encodeURIComponent(getSiteKey())}&description=not.is.null&limit=1`
    const res = await fetch(url, { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` }, signal: AbortSignal.timeout(3000) })
    if (res.ok) {
      const rows = (await res.json()) as unknown[]
      own = Array.isArray(rows) && rows.length > 0
    }
  } catch {
    own = false
  }
  ownCopyCache.set(slug, { own, expires: Date.now() + POSITIVE_TTL_MS })
  return own
}

function withQuery(pathname: string, req: Request): string {
  const i = req.originalUrl.indexOf("?")
  return i === -1 ? pathname : pathname + req.originalUrl.slice(i)
}

export function createPageHandler(distDir: string) {
  // The pristine Vite shell (no canonical, no route content), saved by
  // scripts/prerender.mjs. dist/index.html is the prerendered HOMEPAGE, so it
  // must never be used as the fallback for other URLs.
  let shell: string | null = null
  const readShell = (): string => {
    if (shell !== null) return shell
    try {
      shell = readFileSync(path.join(distDir, "_shell.html"), "utf8")
    } catch {
      console.warn("[pages] dist/_shell.html missing — falling back to dist/index.html (run the prerender build step)")
      shell = readFileSync(path.join(distDir, "index.html"), "utf8")
    }
    return shell
  }

  function sendShell(res: Response, status: number, opts: { canonicalPath?: string; canonicalUrl?: string; robots?: string } = {}): void {
    let html = readShell()
    const canonical = opts.canonicalUrl || (opts.canonicalPath ? `${getSiteUrl()}${opts.canonicalPath}` : "")
    if (canonical) {
      const tag = `<link rel="canonical" href="${canonical}" />`
      html = html.replace("</head>", `    ${tag}\n  </head>`)
    }
    if (opts.robots) res.set("X-Robots-Tag", opts.robots)
    res.status(status).type("html").set("Cache-Control", "no-cache").send(html)
  }

  return async function pageHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
    if (req.method !== "GET" && req.method !== "HEAD") return next()
    if (req.path.startsWith("/api/")) return next()

    let pathname: string
    try {
      pathname = decodeURIComponent(req.path)
    } catch {
      res.status(400).type("text/plain").send("Bad request")
      return
    }
    if (pathname.includes("\0") || pathname.split("/").includes("..")) {
      res.status(400).type("text/plain").send("Bad request")
      return
    }

    // /products/ -> /products ; /index.html and /x/index.html -> /x
    if (pathname.length > 1 && pathname.endsWith("/")) {
      res.redirect(301, withQuery(pathname.replace(/\/+$/, ""), req))
      return
    }

    // The old listing moved to the Icestone-style /tiles page.
    if (pathname === "/products") {
      res.redirect(301, withQuery("/tiles", req))
      return
    }

    // Admin: the SPA shell, never indexed.
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      sendShell(res, 200, { robots: "noindex, nofollow" })
      return
    }

    // Prerendered page for this exact route?
    const file = pathname === "/" ? path.join(distDir, "index.html") : path.join(distDir, pathname, "index.html")
    if (file.startsWith(distDir)) {
      try {
        if ((await stat(file)).isFile()) {
          if (pathname === "/search") res.set("X-Robots-Tag", "noindex, follow")
          res.status(200).set("Cache-Control", "no-cache").sendFile(file)
          return
        }
      } catch {
        // not prerendered — fall through
      }
    }

    // A fixed app route (About, Contact, Tile Calculator …) that was not
    // prerendered — e.g. the host's build server could not start Chrome for
    // scripts/prerender.mjs. Serve the shell with a 200 instead of a 404.
    if (STATIC_ROUTES.has(pathname)) {
      sendShell(res, 200, { canonicalPath: pathname, robots: pathname === "/search" ? "noindex, follow" : undefined })
      return
    }

    // A facet page (/floor-tiles, /room/kitchen-tiles, /size/6x6-tiles …):
    // a known value with at least one tile is a page; filtered views
    // (?size=…) are noindex, like any faceted listing.
    const facet = parseFacetPath(pathname)
    if (facet) {
      const counts = await facetCounts()
      if (counts && !counts.get(`${facet.key}:${facet.slug}`)) {
        sendShell(res, 404, { robots: "noindex" })
        return
      }
      const filtered = req.originalUrl.includes("?") && /[?&](space|room|material|size|finish|design|colour)=/.test(req.originalUrl)
      sendShell(res, 200, { canonicalPath: pathname, robots: filtered ? "noindex, follow" : undefined })
      return
    }

    // A real-looking dynamic URL that was not prerendered: verify it live.
    const match = /^\/(products|categories|blog)\/([^/]+)$/.exec(pathname)
    if (match) {
      const exists = await slugExists(match[1] as Kind, match[2])
      if (exists === false) {
        sendShell(res, 404, { robots: "noindex" })
        return
      }
      if (match[1] === "products" && !(await hasOwnProductCopy(match[2]))) {
        sendShell(res, 200, { canonicalUrl: `${BASE_SITE_URL}${pathname}` })
        return
      }
      sendShell(res, 200, { canonicalPath: pathname })
      return
    }

    // Everything else is a genuine 404 (the client renders its NotFound page).
    sendShell(res, 404, { robots: "noindex" })
  }
}
