import { Link } from "react-router-dom"
import { ArrowRightIcon } from "lucide-react"
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { StorageImage } from "@/components/shared/storage-image"
import { facetImage, facetOptions, useCatalog, type FacetOption } from "@/hooks/use-catalog"
import type { FacetKey } from "@/lib/facets"

interface TilesMegaMenuProps {
  triggerClassName?: string
}

/**
 * icestoneceramica.com "All Tiles" menu: "Browse tiles / View All Tiles", then
 * columns — space with material under it, area in two columns, size, finish,
 * design in two columns — and one promo photo card. Every value is a facet
 * page; only values that have tiles are listed, so it always matches the
 * catalogue in the pakclay.com admin.
 */
export function TilesMegaMenu({ triggerClassName }: TilesMegaMenuProps) {
  const { products, isLoading } = useCatalog()
  const opts = (key: FacetKey) => facetOptions(products, key)
  const promoImage = facetImage(products, "design", "khaprail")

  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger className={triggerClassName}>
        <span className="mr-2 inline-flex flex-col gap-[3px]" aria-hidden="true">
          <span className="block h-0.5 w-3.5 bg-current" />
          <span className="block h-0.5 w-3.5 bg-current" />
          <span className="block h-0.5 w-3.5 bg-current" />
        </span>
        All Tiles
      </NavigationMenuTrigger>
      <NavigationMenuContent>
        <div className="max-h-[calc(100svh-9rem)] w-[min(76rem,calc(100vw-2rem))] overflow-y-auto">
          <div className="flex items-center justify-between px-8 pt-6">
            <p className="text-base font-semibold text-ink">Browse tiles</p>
            <NavigationMenuLink
              render={<Link to="/tiles" />}
              className="flex flex-row items-center gap-1.5 rounded-none p-0 text-sm font-semibold text-primary hover:bg-transparent hover:underline focus:bg-transparent"
            >
              View all tiles <ArrowRightIcon className="size-4" />
            </NavigationMenuLink>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-6 gap-8 p-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex gap-10 p-8 pt-5">
              <div className="flex gap-10">
                <div className="flex flex-col gap-7">
                  <MenuColumn title="Tiles by space" options={opts("space")} />
                  <MenuColumn title="Tiles by material" options={opts("material")} />
                </div>
                <MenuColumn title="Tiles by area" options={opts("room")} columns={2} />
                <MenuColumn title="Tiles by size" options={opts("size")} />
                <MenuColumn title="Tiles by finish" options={opts("finish")} />
                <MenuColumn title="Tiles by design" options={opts("design")} columns={2} />
              </div>
              {promoImage && (
                <NavigationMenuLink
                  render={<Link to="/design/khaprail-tiles" />}
                  className="group/promo relative ml-auto hidden w-56 shrink-0 self-start overflow-hidden rounded-xl p-0 xl:block"
                >
                  <StorageImage src={promoImage} alt="" width={224} height={280} className="aspect-[4/5] h-auto w-full object-cover" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <span className="absolute inset-x-4 bottom-4 flex flex-col text-white">
                    <span className="font-display text-lg leading-tight">Handmade khaprail roof tiles</span>
                    <span className="mt-1 flex items-center gap-1 text-sm font-medium">
                      Shop now <ArrowRightIcon className="size-3.5" />
                    </span>
                  </span>
                </NavigationMenuLink>
              )}
            </div>
          )}
        </div>
      </NavigationMenuContent>
    </NavigationMenuItem>
  )
}

function MenuColumn({ title, options, columns = 1 }: { title: string; options: FacetOption[]; columns?: 1 | 2 }) {
  if (options.length === 0) return null
  return (
    <div className="min-w-0">
      <p className="mb-3 text-sm font-semibold whitespace-nowrap text-primary">{title}</p>
      <ul className={columns === 2 ? "grid grid-cols-2 gap-x-8 gap-y-2" : "flex flex-col gap-2"}>
        {options.map((o) => (
          <li key={o.def.slug}>
            <NavigationMenuLink
              render={<Link to={o.path} />}
              className="block rounded-none p-0 text-sm whitespace-nowrap text-ink/80 hover:bg-transparent hover:text-primary focus:bg-transparent"
            >
              {o.def.label.replace(/ Tiles$/, "")}
            </NavigationMenuLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
