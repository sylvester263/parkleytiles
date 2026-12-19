import { useEffect, useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { CalculatorIcon, MapPinIcon, PhoneIcon } from "lucide-react"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"
import { BrandLogo } from "@/components/brand/brand-logo"
import { TilesMegaMenu } from "@/components/nav/tiles-mega-menu"
import { MobileNav } from "@/components/nav/mobile-nav"
import { useLinkableCategories } from "@/hooks/use-linkable-categories"
import { CONTACT_PHONES } from "@/lib/contact-info"
import { cn } from "@/lib/utils"

// Icestone's blue bar: plain links (no dropdowns) to the most-shopped tile
// pages. Ours are facet pages that all have tiles in the shared catalogue.
const QUICK_LINKS = [
  { to: "/floor-tiles", label: "Floor Tiles" },
  { to: "/wall-tiles", label: "Wall Tiles" },
  { to: "/roof-tiles", label: "Roof Tiles" },
  { to: "/room/bathroom-tiles", label: "Bathroom Tiles" },
  { to: "/room/kitchen-tiles", label: "Kitchen Tiles" },
  { to: "/room/outdoor-tiles", label: "Outdoor Tiles" },
  { to: "/room/swimming-pool-tiles", label: "Pool Tiles" },
  { to: "/material/terracotta-tiles", label: "Terracotta Tiles" },
  { to: "/material/ceramic-tiles", label: "Ceramic Tiles" },
  { to: "/design/jali-tiles", label: "Jali Tiles" },
]

/**
 * icestoneceramica.com header: a white row (logo left; call, stores and
 * calculator right, no search box) above a solid blue bar holding the
 * "All Tiles" mega menu and plain quick links to tile pages. Both stick.
 */
export function SiteHeader() {
  // Every link list uses the linkable set (categories with products), the
  // same rule pakclay.com uses for nav, sitemap and noindex.
  const { categories: linkable, isLoading, error } = useLinkableCategories()
  const [isScrolled, setIsScrolled] = useState(false)
  const phone = CONTACT_PHONES[0]

  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 8)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])


  const barLinkClass =
    "flex h-12 items-center rounded-none bg-transparent px-3.5 text-[0.85rem] font-semibold whitespace-nowrap text-white/95 hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white aria-[current=page]:bg-white/15"

  return (
    <header className={cn("sticky top-0 z-40 bg-white transition-shadow", isScrolled && "shadow-[0_4px_18px_rgb(15_30_60/0.08)]")}>
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:h-20">
        <Link to="/" className="shrink-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label="Pak Clay Tiles home">
          <BrandLogo />
        </Link>


        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <a href={phone.href} className="hidden items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted xl:flex">
            <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary">
              <PhoneIcon className="size-4" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[0.7rem] text-muted-foreground">Call for the best price</span>
              <span className="text-sm font-bold text-ink">{phone.display}</span>
            </span>
          </a>
          <span className="mx-1 hidden h-9 w-px bg-border xl:block" />
          <HeaderIconLink to="/contact" icon={<MapPinIcon className="size-5" />} label="Stores" />
          <HeaderIconLink to="/tile-calculator" icon={<CalculatorIcon className="size-5" />} label="Calculator" />
          <MobileNav categories={linkable} isLoading={isLoading} error={error} />
        </div>
      </div>

      <div className="hidden bg-band lg:block">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <NavigationMenu className="max-w-none justify-start">
            <NavigationMenuList className="justify-start gap-0">
              <TilesMegaMenu
                triggerClassName="h-12 rounded-none bg-primary-dark px-4 text-[0.85rem] font-semibold text-white hover:bg-primary-dark/90 hover:text-white focus:bg-primary-dark focus:text-white data-popup-open:bg-primary-dark data-popup-open:text-white data-open:bg-primary-dark data-open:text-white"
              />
              {QUICK_LINKS.map((link) => (
                <NavigationMenuItem key={link.to} className="hidden xl:block [&:nth-child(-n+8)]:block">
                  <NavigationMenuLink render={<NavLink to={link.to} />} className={barLinkClass}>
                    {link.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>
      </div>
    </header>
  )
}

function HeaderIconLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className="hidden flex-col items-center gap-0.5 rounded-lg px-2.5 py-1.5 text-[0.7rem] font-medium text-ink outline-none hover:bg-muted hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 sm:flex"
    >
      {icon}
      {label}
    </Link>
  )
}
