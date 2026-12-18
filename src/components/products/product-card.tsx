import { Link } from "react-router-dom"
import { ArrowRightIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { StorageImage } from "@/components/shared/storage-image"
import { imageAlt } from "@/lib/seo/image-names"
import { buildSampleRequestMessage, buildWhatsAppUrl } from "@/lib/whatsapp"
import type { Product } from "@/types/product"

const NEW_ARRIVAL_WINDOW_DAYS = 60

// `is_new` is a real editorial decision (admin checkbox, tri-state: true
// always shows the badge, false always hides it) and always wins when set.
// The `created_at`-window check only kicks in when nobody has made that
// call yet (`is_new === null`) — it stays a real "this really is recent"
// signal for future products added days/weeks apart, but the whole catalog
// being bulk-inserted in one session meant it covered almost every card
// with no real signal value, so existing rows were explicitly backfilled
// to `false` rather than left to the fallback (UX_AUDIT_REPORT.md finding 3).
function isNewArrival(product: Pick<Product, "is_new" | "created_at">): boolean {
  if (product.is_new !== null) return product.is_new
  const ageMs = Date.now() - new Date(product.created_at).getTime()
  return ageMs < NEW_ARRIVAL_WINDOW_DAYS * 24 * 60 * 60 * 1000
}

interface ProductCardProps {
  product: Product
}

// icestoneceramica.com listing card: white rounded card, photo on top with
// small badges, an uppercase spec line, the name, then "Get a sample" and a
// round arrow button. No price (prices are quoted directly, as on pakclay.com).
export function ProductCard({ product }: ProductCardProps) {
  const isNew = isNewArrival(product)
  return (
    <div className="group/card flex flex-col overflow-hidden rounded-xl border border-border bg-white transition-shadow hover:shadow-[0_12px_28px_rgb(15_40_80/0.12)]">
      <Link to={`/products/${product.slug}`} className="group/link flex flex-1 flex-col outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
        <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-secondary">
          {product.cover_image_url && (
            <StorageImage
              src={product.cover_image_url}
              alt={imageAlt(product.cover_image_url, product.name)}
              width={320}
              height={320}
              className="h-full w-full object-cover transition-transform duration-700 group-hover/link:scale-105"
            />
          )}
          <div className="absolute top-3 left-3 flex gap-1.5">
            {isNew && (
              <Badge className="h-auto rounded-md bg-clay px-2 py-1 text-[0.62rem] font-bold tracking-wide text-clay-foreground uppercase">New</Badge>
            )}
            {product.is_featured && (
              <Badge className="h-auto rounded-md bg-primary px-2 py-1 text-[0.62rem] font-bold tracking-wide text-white uppercase">Bestseller</Badge>
            )}
          </div>
        </div>
        <div className="flex flex-1 flex-col px-4 pt-3.5">
          {product.size && (
            <p className="text-[0.68rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">{product.size.replace(/\s*X\s*/i, "×")} inch</p>
          )}
          <h3 className="mt-1 line-clamp-2 text-[0.93rem] leading-snug font-semibold text-ink group-hover/link:text-primary">{product.name}</h3>
        </div>
      </Link>
      <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-4">
        <a
          href={buildWhatsAppUrl(buildSampleRequestMessage(product.name))}
          target="_blank"
          rel="noreferrer"
          className="text-[0.8rem] font-bold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          Get a sample
        </a>
        <Link
          to={`/products/${product.slug}`}
          aria-label={`View ${product.name}`}
          tabIndex={-1}
          className="flex size-9 items-center justify-center rounded-full bg-secondary text-primary transition-colors group-hover/card:bg-primary group-hover/card:text-white"
        >
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    </div>
  )
}
