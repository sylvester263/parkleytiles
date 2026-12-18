import { useMemo } from "react"
import { useLinkableCategories } from "@/hooks/use-linkable-categories"
import { useCategoryCoverFallbacks } from "@/hooks/use-category-cover-fallbacks"
import { useLifestyleTiles } from "@/hooks/use-lifestyle-tiles"
import { useCategoryLinkResolver } from "@/hooks/use-category-link-resolver"
import { getDescendantCategoryIds, getRootCategories } from "@/lib/category-tree"
import { categoryImage, ThreeUpSection, type ThreeUpCard } from "./three-up"
import type { Category } from "@/types/category"

/** "Explore Categories" — every root category that has products, three big photos per view. */
export function ExploreCategories() {
  const { categories, allCategories, isLoading } = useLinkableCategories()
  const { covers, isLoading: coversLoading } = useCategoryCoverFallbacks()
  const cards = useMemo<ThreeUpCard[]>(
    () =>
      getRootCategories(categories).map((c) => ({
        id: c.id,
        title: c.name,
        image: categoryImage(allCategories, c, covers),
        alt: c.name,
        to: `/categories/${c.slug}`,
      })),
    [categories, allCategories, covers],
  )
  return (
    <ThreeUpSection
      title="Explore Categories"
      intro="Clay, terracotta, concrete and stone tiles for roofs, floors, walls and outdoor spaces."
      cards={cards}
      isLoading={isLoading || coversLoading}
      viewAllTo="/categories"
      tinted
    />
  )
}

// Room / space words used to pick "space" categories out of the live tree:
// the first level under each root (Kitchen Wall Tiles, Bathroom Floor Tiles,
// Outdoor Floor Tiles, Swimming Pool Tiles …), so material variants below
// them (Terracotta Kitchen Wall Tiles …) don't repeat the same room.
const SPACE_PATTERN = /\b(kitchen|bathroom|living room|bedroom|outdoor|pool|roof|courtyard|terrace|garden|parking)\b/i

/**
 * "Shop Tiles for Every Space": the admin-curated lifestyle tiles first
 * (editable in the pakclay.com admin), then every room-named category that
 * has products, so the row always reflects the real catalogue.
 */
export function ShopForEverySpace() {
  const { tiles, isLoading: lifestyleLoading } = useLifestyleTiles()
  const { categories, allCategories, isLoading } = useLinkableCategories()
  const { covers, isLoading: coversLoading } = useCategoryCoverFallbacks()
  const resolveLink = useCategoryLinkResolver()

  const cards = useMemo<ThreeUpCard[]>(() => {
    const seen = new Set<string>()
    const out: ThreeUpCard[] = []
    const push = (card: ThreeUpCard) => {
      // Admin tiles that point at an empty category resolve to /categories: skip those.
      if (card.to === "/categories" || seen.has(card.to)) return
      seen.add(card.to)
      out.push(card)
    }
    for (const t of tiles) push({ id: `l-${t.id}`, title: t.caption, image: t.image_url, alt: t.image_alt_text || t.caption, to: resolveLink(t.link_url) })
    const rootIds = new Set(getRootCategories(categories).map((c) => c.id))
    for (const c of categories) {
      if (!c.parent_id || !rootIds.has(c.parent_id) || !SPACE_PATTERN.test(c.name)) continue
      push({ id: c.id, title: c.name, image: categoryImage(allCategories, c, covers), alt: c.name, to: `/categories/${c.slug}` })
    }
    return out
  }, [tiles, categories, allCategories, covers, resolveLink])

  return (
    <ThreeUpSection
      title="Shop Tiles for Every Space"
      intro="Kitchens, bathrooms, living rooms, outdoor floors and pools: start from the room you're finishing."
      cards={cards}
      isLoading={lifestyleLoading || isLoading || coversLoading}
      viewAllTo="/categories"
    />
  )
}

// The looks a buyer shops by. Each card links to the one category that holds
// every match (e.g. Concrete Outdoor Floor Tiles holds Otti + Pavers), or to
// a site search for the look word when matches are spread across the tree.
const LOOKS: { title: string; pattern: RegExp; exclude?: RegExp; query: string }[] = [
  { title: "Terracotta", pattern: /terracotta/i, exclude: /jali/i, query: "terracotta" },
  { title: "Khaprail", pattern: /khaprail/i, query: "khaprail" },
  { title: "Mosaic", pattern: /mosaic/i, query: "mosaic" },
  { title: "Jali", pattern: /jali/i, query: "jali" },
  { title: "Concrete & Pavers", pattern: /concrete|otti|paver/i, query: "concrete" },
  { title: "Stone", pattern: /\bstone\b/i, query: "stone" },
  { title: "Marble & Granite", pattern: /marble|granite/i, query: "marble" },
  { title: "Pool", pattern: /pool/i, query: "pool" },
]

/**
 * "Shop by Design": tile looks (terracotta, khaprail, mosaic, jali,
 * concrete, stone, marble, pool) that exist in the catalogue right now,
 * each with a real product photo from inside the look.
 */
export function ShopByDesign() {
  const { categories, allCategories, isLoading } = useLinkableCategories()
  const { covers, isLoading: coversLoading } = useCategoryCoverFallbacks()

  const cards = useMemo<ThreeUpCard[]>(() => {
    const out: ThreeUpCard[] = []
    for (const look of LOOKS) {
      const matches = categories.filter((c) => look.pattern.test(c.name) && !(look.exclude && look.exclude.test(c.name)))
      if (matches.length === 0) continue
      const container = matches.find((m) => {
        const ids = new Set(getDescendantCategoryIds(allCategories, m.id))
        return matches.every((x) => ids.has(x.id))
      })
      const image = (container ? categoryImage(allCategories, container, covers) : null) ?? firstImage(matches, allCategories, covers)
      out.push({
        id: `look-${look.query}`,
        title: look.title,
        image,
        alt: `${look.title} tiles`,
        to: container ? `/categories/${container.slug}` : `/search?q=${encodeURIComponent(look.query)}`,
      })
    }
    return out
  }, [categories, allCategories, covers])

  return (
    <ThreeUpSection
      title="Shop by Design"
      intro="Pick the look first: terracotta, khaprail, mosaic, jali, concrete and stone."
      cards={cards}
      isLoading={isLoading || coversLoading}
      viewAllTo="/products"
      tinted
    />
  )
}

function firstImage(list: Category[], all: Category[], covers: Map<string, string>): string | null {
  for (const c of list) {
    const img = categoryImage(all, c, covers)
    if (img) return img
  }
  return null
}
