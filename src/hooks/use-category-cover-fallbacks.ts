import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

/**
 * category_id -> the cover photo of one real product filed in that category.
 * Most categories have no cover image of their own yet, so the home-page
 * grids fall back to a genuine product photo from the same category instead
 * of an empty tile or a stock picture. One light query, shared by sections.
 */
let cache: Promise<Map<string, string>> | null = null

function load(): Promise<Map<string, string>> {
  if (!supabase) return Promise.resolve(new Map())
  if (!cache) {
    cache = Promise.resolve(
      supabase
        .from("products")
        .select("category_id, cover_image_url, is_featured")
        .not("cover_image_url", "is", null)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false })
    ).then(({ data }) => {
      const map = new Map<string, string>()
      for (const row of (data ?? []) as { category_id: string | null; cover_image_url: string | null }[]) {
        if (row.category_id && row.cover_image_url && !map.has(row.category_id)) map.set(row.category_id, row.cover_image_url)
      }
      return map
    })
  }
  return cache
}

export function useCategoryCoverFallbacks() {
  const [covers, setCovers] = useState<Map<string, string>>(new Map())
  const [isLoading, setIsLoading] = useState(() => supabase !== null)

  useEffect(() => {
    let cancelled = false
    load().then((map) => {
      if (cancelled) return
      setCovers(map)
      setIsLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return { covers, isLoading }
}
