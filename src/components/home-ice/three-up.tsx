import { Link } from "react-router-dom"
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { StorageImage } from "@/components/shared/storage-image"
import { useSnapCarousel } from "@/components/home-stile/use-snap-carousel"
import { getDescendantCategoryIds } from "@/lib/category-tree"
import { cn } from "@/lib/utils"
import type { Category } from "@/types/category"

export interface ThreeUpCard {
  id: string
  title: string
  image: string | null
  alt: string
  to: string
  subtitle?: string
}

/** Category photo, else a real product photo from the category or any of its subcategories. */
export function categoryImage(all: Category[], category: Category, covers: Map<string, string>): string | null {
  if (category.cover_image_url) return category.cover_image_url
  for (const id of getDescendantCategoryIds(all, category.id)) {
    const hit = covers.get(id)
    if (hit) return hit
  }
  return null
}

interface SectionHeaderProps {
  title: string
  intro?: string
  viewAllTo?: string
  viewAllLabel?: string
  carousel?: { canPrev: boolean; canNext: boolean; prev: () => void; next: () => void }
}

/** Bold left-aligned title with round arrow buttons and "View all →" on the right (icestoneceramica.com). */
export function SectionHeader({ title, intro, viewAllTo, viewAllLabel = "View all", carousel }: SectionHeaderProps) {
  const showArrows = carousel && (carousel.canPrev || carousel.canNext)
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h2 className="font-display text-[1.75rem] leading-tight text-ink sm:text-[2.1rem]">{title}</h2>
        {intro && <p className="mt-2 text-[0.95rem] text-muted-foreground">{intro}</p>}
      </div>
      <div className="flex items-center gap-2">
        {showArrows && (
          <span className="hidden items-center gap-2 sm:flex">
            <RoundArrow direction="prev" onClick={carousel.prev} disabled={!carousel.canPrev} />
            <RoundArrow direction="next" onClick={carousel.next} disabled={!carousel.canNext} />
          </span>
        )}
        {viewAllTo && (
          <Link to={viewAllTo} className="ml-2 flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-primary">
            {viewAllLabel}
            <ArrowRightIcon className="size-4" />
          </Link>
        )}
      </div>
    </div>
  )
}

function RoundArrow({ direction, onClick, disabled }: { direction: "prev" | "next"; onClick: () => void; disabled: boolean }) {
  const Icon = direction === "prev" ? ChevronLeftIcon : ChevronRightIcon
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "prev" ? "Previous" : "Next"}
      className="flex size-10 items-center justify-center rounded-full border border-border bg-white text-ink shadow-sm outline-none transition hover:border-primary hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40"
    >
      <Icon className="size-4" />
    </button>
  )
}

interface ThreeUpSectionProps {
  title: string
  intro?: string
  cards: ThreeUpCard[]
  isLoading: boolean
  viewAllTo?: string
  /** Pale ice-blue wash behind the section (alternating rhythm like the reference). */
  tinted?: boolean
  headingLevel?: "h2" | "h3"
}

/**
 * The reference shows six small cards per row; this build shows THREE big
 * cards per view (two on tablets, one-and-a-bit on phones) and scrolls
 * sideways for the rest. Big 4:3 photos, title underneath.
 */
export function ThreeUpSection({ title, intro, cards, isLoading, viewAllTo, tinted }: ThreeUpSectionProps) {
  const carousel = useSnapCarousel()
  if (!isLoading && cards.length === 0) return null

  return (
    <section className={cn("py-14 sm:py-16", tinted ? "bg-ice" : "bg-white")}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader title={title} intro={intro} viewAllTo={viewAllTo} carousel={carousel} />
        <div ref={carousel.ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-4 px-4 sm:mx-0 sm:scroll-px-0 sm:px-0">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="w-[82%] shrink-0 sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]">
                  <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                  <Skeleton className="mx-auto mt-4 h-5 w-1/3" />
                </div>
              ))
            : cards.map((card) => (
                <Link
                  key={card.id}
                  to={card.to}
                  className="group w-[82%] shrink-0 snap-start outline-none sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]"
                >
                  <div className="overflow-hidden rounded-xl bg-secondary ring-1 ring-black/5 transition-shadow group-hover:shadow-[0_14px_30px_rgb(15_40_80/0.16)] group-focus-visible:ring-3 group-focus-visible:ring-ring/60">
                    {card.image ? (
                      <StorageImage
                        src={card.image}
                        alt={card.alt}
                        width={560}
                        height={420}
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex aspect-[4/3] w-full items-center justify-center bg-gradient-to-br from-secondary to-ice text-primary/40">
                        <span className="font-display text-5xl">{card.title.charAt(0)}</span>
                      </div>
                    )}
                  </div>
                  <p className="mt-4 text-center text-[1.05rem] font-semibold text-ink group-hover:text-primary">{card.title}</p>
                  {card.subtitle && <p className="mt-0.5 text-center text-sm text-muted-foreground">{card.subtitle}</p>}
                </Link>
              ))}
        </div>
      </div>
    </section>
  )
}
