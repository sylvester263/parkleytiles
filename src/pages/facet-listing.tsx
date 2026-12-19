import { useMemo, useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import { ChevronRightIcon, MinusIcon, PlusIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { ProductCard } from "@/components/products/product-card"
import { useCatalog, facetOptions, type CatalogProduct, type FacetOption } from "@/hooks/use-catalog"
import { useDocumentHead } from "@/hooks/use-document-head"
import { DIMENSION_BY_KEY, FILTER_ORDER, findValue, parseFacetPath, type FacetKey } from "@/lib/facets"
import { NotFound } from "@/pages/not-found"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 30
const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "Name A–Z" },
] as const

// Query keys per dimension: ?size=6x6&finish=glazed&colour=red …
const PARAM: Record<FacetKey, string> = {
  space: "space",
  room: "room",
  material: "material",
  size: "size",
  finish: "finish",
  design: "design",
  colour: "colour",
}

const INTROS: Record<FacetKey, (title: string) => string> = {
  space: (t) => `${t} in terracotta, clay, stone and glazed finishes, made in Lahore and delivered across Pakistan. Filter by size, finish, room and design.`,
  room: (t) => `${t} chosen for how the room is used: the right finish, slip resistance and size for the space. Visit our Lahore and Islamabad showrooms to see them laid.`,
  material: (t) => `Every ${t.toLowerCase()} we make, with sizes, finishes and designs side by side so you can compare.`,
  size: (t) => `All ${t.toLowerCase()} in one place. Use the calculator to work out how many you need, with 10% extra for cuts.`,
  finish: (t) => `${t} across floor, wall and roof ranges. Narrow by room, size or design.`,
  design: (t) => `${t} for floors, walls and facades. Pick a colour or size to narrow the list.`,
  colour: (t) => `${t} across every range we make. Order a sample to see the true colour in your light.`,
}

/**
 * Icestone-style listing: one page per facet value (/floor-tiles,
 * /room/kitchen-tiles, /size/6x6-tiles …) plus /tiles for everything.
 * Breadcrumb, blue hero with the sibling values as pills, then a filter
 * sidebar of every OTHER dimension. Counts come from the page's own tiles
 * and stay put while filters are ticked; ticks live in the URL, OR within
 * a group and AND across groups, with removable chips and "Clear all".
 */
export function FacetListing() {
  const { pathname } = useLocation()
  // A fresh page (filters, "load more") for every facet value.
  return <FacetListingPage key={pathname} pathname={pathname} />
}

function FacetListingPage({ pathname }: { pathname: string }) {
  const isAll = pathname.replace(/\/+$/, "") === "/tiles"
  const facet = isAll ? null : parseFacetPath(pathname)
  const { products, isLoading } = useCatalog()
  const [params, setParams] = useSearchParams()
  const [visible, setVisible] = useState(PAGE_SIZE)

  const dim = facet ? DIMENSION_BY_KEY[facet.key] : null
  const value = facet ? findValue(facet.key, facet.slug) : null
  const title = value?.title ?? "All Tiles"

  const facetKey = facet?.key ?? null
  const facetSlug = facet?.slug ?? null
  const base = useMemo(
    () => (facetKey && facetSlug ? products.filter((p) => p.facets[facetKey].includes(facetSlug)) : products),
    [products, facetKey, facetSlug],
  )

  const groups = useMemo(
    () =>
      FILTER_ORDER.filter((k) => k !== facetKey)
        .map((key) => ({ key, options: facetOptions(base, key) }))
        .filter((g) => g.options.length > 1 || (g.options.length === 1 && g.options[0].count < base.length)),
    [base, facetKey],
  )

  const selected = useMemo(() => {
    const out = {} as Record<FacetKey, string[]>
    for (const key of FILTER_ORDER) out[key] = params.getAll(PARAM[key])
    return out
  }, [params])

  const sort = (params.get("sort") ?? "featured") as (typeof SORTS)[number]["value"]

  const filtered = useMemo(() => {
    const list = base.filter((p) =>
      FILTER_ORDER.every((key) => selected[key].length === 0 || selected[key].some((v) => p.facets[key].includes(v))),
    )
    return sortProducts(list, sort)
  }, [base, selected, sort])

  const siblings = facet ? facetOptions(products, facet.key) : []
  const chips = FILTER_ORDER.flatMap((key) =>
    selected[key].map((slug) => ({ key, slug, label: findValue(key, slug)?.label ?? slug })),
  )

  function toggle(key: FacetKey, slug: string) {
    const next = new URLSearchParams(params)
    const current = next.getAll(PARAM[key])
    next.delete(PARAM[key])
    const updated = current.includes(slug) ? current.filter((v) => v !== slug) : [...current, slug]
    updated.forEach((v) => next.append(PARAM[key], v))
    setParams(next, { replace: true, preventScrollReset: true })
    setVisible(PAGE_SIZE)
  }
  function clearAll() {
    const next = new URLSearchParams()
    if (params.get("sort")) next.set("sort", params.get("sort")!)
    setParams(next, { replace: true, preventScrollReset: true })
    setVisible(PAGE_SIZE)
  }
  function setSort(v: string) {
    const next = new URLSearchParams(params)
    if (v === "featured") next.delete("sort")
    else next.set("sort", v)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const description = facet && dim ? INTROS[facet.key](title) : "Every tile in the Pak Clay range: floor, wall and roof tiles in terracotta, clay, stone and glazed finishes. Filter by size, finish, material, room, design and colour."

  useDocumentHead(
    !isAll && !isLoading && base.length === 0
      ? null
      : {
          title: `${title} in Pakistan`,
          description,
          path: pathname.replace(/\/+$/, "") || "/tiles",
          noindex: chips.length > 0,
        },
  )

  if (!isAll && (!facet || !value)) return <NotFound />
  if (!isAll && !isLoading && base.length === 0) return <NotFound />

  const filterPanel = (
    <FilterGroups groups={groups} selected={selected} onToggle={toggle} />
  )

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRightIcon className="size-3.5" />
          {dim?.crumb && (
            <>
              <span>{dim.crumb}</span>
              <ChevronRightIcon className="size-3.5" />
            </>
          )}
          <span className="text-ink" aria-current="page">{title}</span>
        </nav>

        <section className="mt-4 rounded-2xl bg-ice px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-sm font-medium text-primary">{dim ? dim.eyebrow : "Shop all tiles"}</p>
          <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-ink/70">{description}</p>
        </section>

        {siblings.length > 1 && (
          <div className="-mx-4 mt-5 overflow-x-auto px-4 sm:-mx-6 sm:px-6 [scrollbar-width:none]">
            <ul className="flex w-max gap-2 pb-1">
              {siblings.map((o) => {
                const active = o.def.slug === facet?.slug
                return (
                  <li key={o.def.slug}>
                    <Link
                      to={o.path}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors",
                        active ? "border-primary bg-primary text-white" : "border-border bg-white text-ink hover:border-primary hover:text-primary",
                      )}
                    >
                      {o.def.title}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-36">
            <p className="mb-2 text-base font-semibold text-ink">Filters</p>
            {isLoading ? <SidebarSkeleton /> : filterPanel}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <Sheet>
              <SheetTrigger className="flex h-10 items-center gap-2 rounded-lg border border-border px-3.5 text-sm font-medium text-ink lg:hidden">
                <SlidersHorizontalIcon className="size-4" /> Filters{chips.length > 0 && ` (${chips.length})`}
              </SheetTrigger>
              <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto p-0">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                  <SheetTitle className="text-base font-semibold">Filters</SheetTitle>
                  <SheetClose className="flex size-9 items-center justify-center rounded-full hover:bg-muted" aria-label="Close filters">
                    <XIcon className="size-4" />
                  </SheetClose>
                </div>
                <div className="px-5 py-2">{filterPanel}</div>
                <div className="sticky bottom-0 flex gap-3 border-t border-border bg-white p-4">
                  <button type="button" onClick={clearAll} className="h-11 flex-1 rounded-lg border border-border text-sm font-medium">Clear all</button>
                  <SheetClose className="h-11 flex-1 rounded-lg bg-primary text-sm font-semibold text-white">
                    Show {filtered.length} tiles
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>

            <p className="text-sm text-muted-foreground tabular-nums">
              {isLoading ? "Loading tiles…" : `Showing ${filtered.length} ${filtered.length === 1 ? "tile" : "tiles"}`}
            </p>

            <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
              Sort by
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-primary"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button
                  key={`${c.key}-${c.slug}`}
                  type="button"
                  onClick={() => toggle(c.key, c.slug)}
                  className="flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-sm text-ink hover:bg-secondary/70"
                  aria-label={`Remove ${c.label}`}
                >
                  {c.label} <XIcon className="size-3.5" />
                </button>
              ))}
              <button type="button" onClick={clearAll} className="ml-1 text-sm font-medium text-primary hover:underline">
                Clear all
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[3/4] rounded-xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-border px-6 py-14 text-center">
              <p className="font-medium text-ink">No tiles match these filters</p>
              <button type="button" onClick={clearAll} className="mt-3 text-sm font-medium text-primary hover:underline">Clear all filters</button>
            </div>
          ) : (
            <>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
                {filtered.slice(0, visible).map((p) => (
                  <li key={p.id} className="min-w-0">
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
              {visible < filtered.length && (
                <div className="mt-8 flex flex-col items-center gap-2">
                  <p className="text-sm text-muted-foreground tabular-nums">Showing {visible} of {filtered.length}</p>
                  <button
                    type="button"
                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                    className="h-11 rounded-lg border border-primary px-6 text-sm font-semibold text-primary hover:bg-primary hover:text-white"
                  >
                    Load more
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function sortProducts(list: CatalogProduct[], sort: string): CatalogProduct[] {
  const copy = [...list]
  if (sort === "newest") return copy.sort((a, b) => b.created_at.localeCompare(a.created_at))
  if (sort === "name") return copy.sort((a, b) => a.name.localeCompare(b.name))
  // Featured: admin-featured first, then the photo-ready ones, then newest.
  return copy.sort(
    (a, b) =>
      Number(b.is_featured) - Number(a.is_featured) ||
      Number(Boolean(b.cover_image_url)) - Number(Boolean(a.cover_image_url)) ||
      b.created_at.localeCompare(a.created_at),
  )
}

function FilterGroups({
  groups,
  selected,
  onToggle,
}: {
  groups: { key: FacetKey; options: FacetOption[] }[]
  selected: Record<FacetKey, string[]>
  onToggle: (key: FacetKey, slug: string) => void
}) {
  return (
    <div className="divide-y divide-border">
      {groups.map((g) => (
        <FilterGroup key={g.key} title={DIMENSION_BY_KEY[g.key].label} options={g.options} selected={selected[g.key]} onToggle={(slug) => onToggle(g.key, slug)} />
      ))}
    </div>
  )
}

const COLLAPSED_LIMIT = 8

function FilterGroup({ title, options, selected, onToggle }: { title: string; options: FacetOption[]; selected: string[]; onToggle: (slug: string) => void }) {
  const [open, setOpen] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const shown = showAll ? options : options.slice(0, COLLAPSED_LIMIT)
  return (
    <div className="py-4">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between text-sm font-semibold text-ink">
        {title}
        {open ? <MinusIcon className="size-4 text-muted-foreground" /> : <PlusIcon className="size-4 text-muted-foreground" />}
      </button>
      {open && (
        <ul className="mt-3 flex flex-col gap-2.5">
          {shown.map((o) => {
            const checked = selected.includes(o.def.slug)
            return (
              <li key={o.def.slug}>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink/80 hover:text-ink">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(o.def.slug)}
                    className="size-4 rounded border-border accent-primary focus-visible:outline-2 focus-visible:outline-primary"
                  />
                  <span className="flex-1">{o.def.label}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{o.count}</span>
                </label>
              </li>
            )
          })}
          {options.length > COLLAPSED_LIMIT && (
            <li>
              <button type="button" onClick={() => setShowAll((v) => !v)} className="text-sm font-medium text-primary hover:underline">
                {showAll ? "Show less" : `Show all ${options.length}`}
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  )
}

function SidebarSkeleton() {
  return (
    <div className="flex flex-col gap-6 pt-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-2.5">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  )
}
