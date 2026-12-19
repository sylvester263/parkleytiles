import { classify, DIMENSIONS, FILTER_ORDER, type FacetKey } from "../../src/lib/facets.js"

// Server copy of the storefront's facet counts (src/hooks/use-catalog.ts):
// classifies every product once (cached 10 minutes) so the page handler can
// 404 an empty facet page and the sitemap can list only pages with tiles.

interface Row {
  name: string
  size: string | null
  category_id: string | null
}
interface Cat {
  id: string
  name: string
  parent_id: string | null
}

const TTL_MS = 10 * 60 * 1000
let cached: { counts: Map<string, number>; expires: number } | null = null

/** "key:slug" → number of tiles; null when the catalogue could not be read (fail open). */
export async function facetCounts(): Promise<Map<string, number> | null> {
  if (cached && cached.expires > Date.now()) return cached.counts
  const base = process.env.VITE_SUPABASE_URL
  const anonKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!base || !anonKey) return null
  const headers = { apikey: anonKey, Authorization: `Bearer ${anonKey}` }
  try {
    const [pRes, cRes] = await Promise.all([
      fetch(`${base}/rest/v1/products?select=name,size,category_id`, { headers, signal: AbortSignal.timeout(5000) }),
      fetch(`${base}/rest/v1/categories?select=id,name,parent_id`, { headers, signal: AbortSignal.timeout(5000) }),
    ])
    if (!pRes.ok || !cRes.ok) return null
    const products = (await pRes.json()) as Row[]
    const categories = (await cRes.json()) as Cat[]
    const byId = new Map(categories.map((c) => [c.id, c]))
    const counts = new Map<string, number>()
    for (const p of products) {
      const names: string[] = []
      let c = p.category_id ? byId.get(p.category_id) : undefined
      let guard = 0
      while (c && guard++ < 10) {
        names.push(c.name)
        c = c.parent_id ? byId.get(c.parent_id) : undefined
      }
      const f = classify({ name: p.name, size: p.size, categoryNames: names })
      for (const key of FILTER_ORDER) for (const v of f[key]) counts.set(`${key}:${v}`, (counts.get(`${key}:${v}`) ?? 0) + 1)
    }
    cached = { counts, expires: Date.now() + TTL_MS }
    return counts
  } catch {
    return null
  }
}

/** Every facet page path that has at least one tile. */
export function facetPaths(counts: Map<string, number>): string[] {
  const out: string[] = []
  for (const [k] of counts) {
    const [key, slug] = k.split(":") as [FacetKey, string]
    const dim = DIMENSIONS.find((d) => d.key === key)
    if (dim) out.push(dim.path(slug))
  }
  return out.sort()
}
