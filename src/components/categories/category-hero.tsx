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
      <span aria-hidden="true" className="pointer-events-none absolute -top-16 -right-10 size-72 rounded-[2.5rem] border-[28px] border-white/[0.06] rotate-12" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-[2.5rem] border-[28px] border-white/[0.05] rotate-12" />
      <p className="relative text-xs font-bold tracking-[0.2em] text-white/75 uppercase">{eyebrow}</p>
      <h1 className="relative mt-3 max-w-3xl font-display text-[2rem] leading-[1.1] sm:text-[2.6rem]">{title}</h1>
      {description && <p className="relative mt-4 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-[0.95rem]">{description}</p>}
      {links.length > 0 && (
        <nav aria-label={`${title} subcategories`} className="relative mt-4 flex max-w-3xl flex-wrap gap-x-1 gap-y-1.5 text-sm">
          {links.map((l, i) => (
            <span key={l.to} className="flex items-center gap-1">
              {i > 0 && <span className="text-white/50">·</span>}
              <Link to={l.to} className="font-medium underline decoration-white/50 underline-offset-4 hover:decoration-white">
                {l.label}
              </Link>
            </span>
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
