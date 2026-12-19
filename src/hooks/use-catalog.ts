import { useEffect, useMemo, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useCategories } from "@/hooks/use-categories"
import { classify, DIMENSIONS, findValue, parseSize, type FacetKey, type FacetValueDef, type ProductFacets } from "@/lib/facets"
import type { Product } from "@/types/product"
import type { Category } from "@/types/category"

const PRODUCT_COLUMNS = "id, name, slug, category_id, size, cover_image_url, is_featured, is_new, price, created_at"

export interface CatalogProduct extends Product {
  facets: ProductFacets
}

export interface FacetOption {
  def: FacetValueDef
  count: number
  path: string
}

// The whole catalogue (~120 tiles) loads once per visit and every facet page,
// menu and filter is worked out from it in the browser, like Icestone's
// instant filtering. Shared promise so the header, footer and page fetch once.
let cache: Promise<{ products: Product[]; error: string | null }> | null = null
function loadProducts() {
  if (!supabase) return Promise.resolve({ products: [] as Product[], error: "Supabase project not configured yet" })
  if (!cache) {
    cache = Promise.resolve(supabase.from("products").select(PRODUCT_COLUMNS).order("created_at", { ascending: false })).then(
      ({ data, error }) => {
        if (error) cache = null
        return { products: (data ?? []) as Product[], error: error?.message ?? null }
      },
    )
  }
  return cache
}

function categoryChain(byId: Map<string, Category>, id: string | null): string[] {
  const out: string[] = []
  let current = id ? byId.get(id) : undefined
  let guard = 0
  while (current && guard++ < 10) {
    out.push(current.name)
    current = current.parent_id ? byId.get(current.parent_id) : undefined
  }
  return out
}

export function useCatalog() {
  const { categories, isLoading: categoriesLoading } = useCategories()
  const [state, setState] = useState<{ products: Product[]; error: string | null } | null>(null)

  useEffect(() => {
    let cancelled = false
    loadProducts().then((result) => {
      if (!cancelled) setState(result)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const products = useMemo<CatalogProduct[]>(() => {
    if (!state) return []
    const byId = new Map(categories.map((c) => [c.id, c]))
    return state.products.map((p) => ({
      ...p,
      facets: classify({ name: p.name, size: p.size, categoryNames: categoryChain(byId, p.category_id) }),
    }))
  }, [state, categories])

  return { products, isLoading: state === null || (categoriesLoading && categories.length === 0), error: state?.error ?? null }
}

/** Every value of a dimension that at least one of `products` has, with its count, most first (sizes by area). */
export function facetOptions(products: CatalogProduct[], key: FacetKey): FacetOption[] {
  const counts = new Map<string, number>()
  for (const p of products) for (const v of p.facets[key]) counts.set(v, (counts.get(v) ?? 0) + 1)
  const dim = DIMENSIONS.find((d) => d.key === key)!
  const options: FacetOption[] = []
  for (const [slug, count] of counts) {
    const def = findValue(key, slug)
    if (def) options.push({ def, count, path: dim.path(slug) })
  }
  if (key === "size") return options.sort((a, b) => (parseSize(a.def.slug)?.area ?? 0) - (parseSize(b.def.slug)?.area ?? 0))
  if (key === "space" || key === "room") {
    // Keep the defined order for these (floor, wall, roof / kitchen, bathroom …), like the reference.
    const order = (dim.values ?? []).map((v) => v.slug)
    return options.sort((a, b) => order.indexOf(a.def.slug) - order.indexOf(b.def.slug))
  }
  return options.sort((a, b) => b.count - a.count)
}

/** A product's best photo for a facet card: featured tiles first. */
export function facetImage(products: CatalogProduct[], key: FacetKey, slug: string): string | null {
  const inFacet = products.filter((p) => p.facets[key].includes(slug) && p.cover_image_url)
  const pick = inFacet.find((p) => p.is_featured) ?? inFacet[0]
  return pick?.cover_image_url ?? null
}
