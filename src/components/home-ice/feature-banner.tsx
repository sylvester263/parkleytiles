import { Link } from "react-router-dom"
import { ArrowRightIcon } from "lucide-react"
import { StorageImage } from "@/components/shared/storage-image"
import { useLinkableCategories } from "@/hooks/use-linkable-categories"
import { useCategoryCoverFallbacks } from "@/hooks/use-category-cover-fallbacks"
import { getRootCategories } from "@/lib/category-tree"
import { HERITAGE_IMAGE_JPG, HERITAGE_IMAGE_WEBP_SRCSET, HERITAGE_IMAGE_WIDTH, HERITAGE_IMAGE_HEIGHT } from "@/lib/heritage-image"
import { categoryImage } from "./three-up"

/**
 * One wide, rounded photo banner with a centred headline and a white
 * button (the reference's "1200×1800 mm Large Slabs" block). Here it
 * promotes the Khaprail range, the client's signature product.
 */
export function FeatureBanner() {
  const { categories, allCategories } = useLinkableCategories()
  const { covers } = useCategoryCoverFallbacks()
  const khaprail = getRootCategories(categories).find((c) => /khaprail/i.test(c.name)) ?? null
  const image = khaprail ? categoryImage(allCategories, khaprail, covers) : null
  const to = khaprail ? `/categories/${khaprail.slug}` : "/categories"

  return (
    <section className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Link to={to} className="group relative block h-[380px] overflow-hidden rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/60 sm:h-[460px] lg:h-[540px]">
          {image ? (
            <StorageImage src={image} alt="" width={1400} height={700} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.5s] group-hover:scale-[1.03]" />
          ) : (
            <picture>
              <source srcSet={HERITAGE_IMAGE_WEBP_SRCSET} sizes="(min-width: 1280px) 1232px, 100vw" type="image/webp" />
              <img src={HERITAGE_IMAGE_JPG} alt="" width={HERITAGE_IMAGE_WIDTH} height={HERITAGE_IMAGE_HEIGHT} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            </picture>
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/5" />
          <span className="absolute inset-x-6 bottom-10 flex flex-col items-center text-center text-white sm:bottom-14">
            <span className="font-display text-3xl leading-tight sm:text-5xl">Handmade Khaprail Roof Tiles</span>
            <span className="mt-3 max-w-xl text-sm text-white/90 sm:text-base">
              Fired clay that keeps rooms cooler in summer and weathers to a warmer colour every year.
            </span>
            <span className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-ink transition group-hover:bg-white/90">
              Shop khaprail tiles <ArrowRightIcon className="size-4" />
            </span>
          </span>
        </Link>
      </div>
    </section>
  )
}
