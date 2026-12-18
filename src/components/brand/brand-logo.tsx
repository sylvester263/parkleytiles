import { cn } from "@/lib/utils"

interface BrandMarkProps {
  className?: string
  /** "brand" = blue tile with white grid; "inverse" = white tile with blue grid. */
  tone?: "brand" | "inverse"
}

/**
 * Parkley Tiles mark — a rounded square split into four tiles, one of them
 * set off in a lighter blue, like a single tile picked out of a laid floor.
 * Placeholder lockup until the client supplies the final brand and logo.
 */
export function BrandMark({ className, tone = "brand" }: BrandMarkProps) {
  const base = tone === "brand" ? "#1F4F8C" : "#FFFFFF"
  const line = tone === "brand" ? "#FFFFFF" : "#1F4F8C"
  const accent = tone === "brand" ? "#6FA4E3" : "#BFD6F2"
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <rect width="40" height="40" rx="9" fill={base} />
      <rect x="21.5" y="7.5" width="11" height="11" rx="2" fill={accent} />
      <path d="M20 6v28M6 20h28" stroke={line} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

interface BrandLogoProps {
  className?: string
  /** "dark" text for white backgrounds, "light" text for dark backgrounds. */
  variant?: "dark" | "light"
}

export function BrandLogo({ className, variant = "dark" }: BrandLogoProps) {
  const isLight = variant === "light"
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark className="size-10 shrink-0 sm:size-11" tone={isLight ? "inverse" : "brand"} />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-[1.35rem] tracking-tight sm:text-[1.5rem]", isLight ? "text-white" : "text-primary")}>
          PARKLEY
        </span>
        <span className={cn("mt-1 text-[0.6rem] font-semibold tracking-[0.42em] sm:text-[0.65rem]", isLight ? "text-white/80" : "text-ink/65")}>
          TILES · LAHORE
        </span>
      </span>
    </span>
  )
}
