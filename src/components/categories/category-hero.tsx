import { Link } from "react-router-dom"
import { getRootCategories } from "@/lib/category-tree"
import { cn } from "@/lib/utils"
import type { Category } from "@/types/category"

interface CategoryHeroProps {
  eyebrow: string
  title: string
  description: string
  links?: { label: string; to: string }[]
}

/** Rounded deep-blue title box with an eyebrow, big title, one-line intro and underlined quick links (icestoneceramica.com). */
export function CategoryHero({ eyebrow, title, description, links = [] }: CategoryHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-primary px-6 py-9 text-white sm:px-10 sm:py-11">
      {/* Signature: grout lines from the logo's tile grid, fading in from the right. */}
      <span aria-hidden="true" className="grout-grid pointer-events-none absolute inset-y-0 right-0 w-1/2" />
      <p className="relative text-sm font-medium text-white/80">{eyebrow}</p>
      <h1 className="relative mt-3 max-w-3xl font-display text-[2rem] leading-[1.1] sm:text-[2.6rem]">{title}</h1>
      {description && <p className="relative mt-4 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-[0.95rem]">{description}</p>}
      {links.length > 0 && (
        <nav aria-label={`${title} subcategories`} className="relative mt-5 flex max-w-3xl flex-wrap gap-2 text-sm">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-md border border-white/25 px-3 py-1.5 font-medium transition-colors hover:border-white/60 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </section>
  )
}

/** Pill row of every root category with products; the current one is filled. */
export function RootCategoryChips({ categories, activeRootId }: { categories: Category[]; activeRootId: string }) {
  const roots = getRootCategories(categories)
  if (roots.length < 2) return null
  return (
    <nav aria-label="Categories" className="no-scrollbar -mx-4 my-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
      {roots.map((root) => (
        <Link
          key={root.id}
          to={`/categories/${root.slug}`}
          aria-current={root.id === activeRootId ? "page" : undefined}
          className={cn(
            "h-10 shrink-0 rounded-full border px-4 text-sm leading-[2.4rem] font-semibold whitespace-nowrap transition-colors",
            root.id === activeRootId ? "border-primary bg-primary text-white" : "border-border bg-white text-ink hover:border-primary hover:text-primary"
          )}
        >
          {root.name}
        </Link>
      ))}
    </nav>
  )
}
