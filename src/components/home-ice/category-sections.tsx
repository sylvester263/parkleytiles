import { useMemo } from "react"
import { useLinkableCategories } from "@/hooks/use-linkable-categories"
import { useLifestyleTiles } from "@/hooks/use-lifestyle-tiles"
import { facetImage, facetOptions, useCatalog, type CatalogProduct } from "@/hooks/use-catalog"
import type { FacetKey } from "@/lib/facets"
import { ThreeUpSection, type ThreeUpCard } from "./three-up"
import type { Category } from "@/types/category"

// The three home grids link to the same facet pages as the nav, exactly as
// icestoneceramica.com does (Floor Tiles → /floor-tiles, Kitchen → /room/
// kitchen-tiles, Hexagon → /design/hexagon-tiles). Only values that have
// tiles appear; photos are the category's cover when one matches the
// title, else a real product photo from inside the page.

function cardsFor(
  products: CatalogProduct[],
  key: FacetKey,
  imageFor: (slug: string, title: string) => string | null,
): ThreeUpCard[] {
  return facetOptions(products, key).map((o) => ({
    id: `${key}-${o.def.slug}`,
    title: o.def.title,
    subtitle: `${o.count} ${o.count === 1 ? "tile" : "tiles"}`,
    image: imageFor(o.def.slug, o.def.title) ?? facetImage(products, key, o.def.slug),
    alt: o.def.title,
    to: o.path,
  }))
}

function coverByName(categories: Category[]) {
  const map = new Map<string, string>()
  for (const c of categories) if (c.cover_image_url) map.set(c.name.toLowerCase(), c.cover_image_url)
  return (title: string) => map.get(title.toLowerCase()) ?? null
}

/** "Explore categories": floor, wall, roof, then each material. */
export function ExploreCategories() {
  const { products, isLoading } = useCatalog()
  const { allCategories } = useLinkableCategories()
  const cards = useMemo(() => {
    const cover = coverByName(allCategories)
    return [...cardsFor(products, "space", (_, t) => cover(t)), ...cardsFor(products, "material", (_, t) => cover(t))]
  }, [products, allCategories])
  return (
    <ThreeUpSection
      title="Explore categories"
      intro="Clay, terracotta, concrete and stone tiles for roofs, floors, walls and outdoor spaces."
      cards={cards}
      isLoading={isLoading}
      viewAllTo="/tiles"
      tinted
    />
  )
}

/** "Shop tiles for every space": one card per room, admin lifestyle photos first. */
export function ShopForEverySpace() {
  const { products, isLoading } = useCatalog()
  const { tiles, isLoading: lifestyleLoading } = useLifestyleTiles()
  const { allCategories } = useLinkableCategories()
  const cards = useMemo(() => {
    const cover = coverByName(allCategories)
    return cardsFor(products, "room", (slug, title) => {
      const word = slug.replace(/-/g, " ").replace("rooftop", "roof")
      const lifestyle = tiles.find((t) => t.caption.toLowerCase().includes(word))
      return lifestyle?.image_url ?? cover(title)
    })
  }, [products, tiles, allCategories])
  return (
    <ThreeUpSection
      title="Shop tiles for every space"
      intro="Kitchens, bathrooms, living rooms, outdoor floors and pools: start from the room you're finishing."
      cards={cards}
      isLoading={isLoading || lifestyleLoading}
      viewAllTo="/tiles"
    />
  )
}

/** "Shop by design": square, hexagon, mosaic, jali, khaprail and every other look with tiles. */
export function ShopByDesign() {
  const { products, isLoading } = useCatalog()
  const cards = useMemo(() => cardsFor(products, "design", () => null), [products])
  return (
    <ThreeUpSection
      title="Shop by design"
      intro="Pick the look first: hexagon, mosaic, jali, khaprail, brick and stone cladding."
      cards={cards}
      isLoading={isLoading}
      viewAllTo="/tiles"
      tinted
    />
  )
}
