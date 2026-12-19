import { useState } from "react"
import { Link } from "react-router-dom"
import { CalculatorIcon, MapPinIcon, MenuIcon, NewspaperIcon, PhoneIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"
import { Skeleton } from "@/components/ui/skeleton"
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon"
import { cn } from "@/lib/utils"
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from "@/lib/whatsapp"
import { CONTACT_PHONES } from "@/lib/contact-info"
import { useMobileDrawer } from "@/lib/mobile-drawer-context"
import { facetOptions, useCatalog } from "@/hooks/use-catalog"
import type { FacetKey } from "@/lib/facets"
import type { Category } from "@/types/category"

interface MobileNavProps {
  // Kept for the header's call signature; the drawer is built from facets now.
  categories?: Category[]
  isLoading?: boolean
  error?: string | null
  triggerClassName?: string
}

const GROUPS: { key: FacetKey; title: string }[] = [
  { key: "space", title: "Tiles by space" },
  { key: "room", title: "Tiles by area" },
  { key: "size", title: "Tiles by size" },
  { key: "design", title: "Tiles by design" },
  { key: "finish", title: "Tiles by finish" },
  { key: "material", title: "Tiles by material" },
]

/**
 * icestoneceramica.com mobile drawer: "All tiles", then one accordion per
 * dimension (space, area, size, design, finish), then Blog, Calculator,
 * Store, Call and WhatsApp. Same facet pages as the desktop mega menu.
 */
export function MobileNav({ triggerClassName }: MobileNavProps) {
  const { categoryDrawerOpen, setCategoryDrawerOpen } = useMobileDrawer()
  const { products, isLoading } = useCatalog()
  const [open, setOpen] = useState<string[]>([])
  const phone = CONTACT_PHONES[0]

  const rowClass = "flex min-h-12 items-center gap-3 border-b border-border py-2.5 text-base font-medium text-ink"

  return (
    <Sheet open={categoryDrawerOpen} onOpenChange={setCategoryDrawerOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className={cn("size-11 lg:hidden", triggerClassName)} />}>
        <MenuIcon />
        <span className="sr-only">Open menu</span>
      </SheetTrigger>
      <SheetContent side="right" showCloseButton={false} className="w-full gap-0 p-0 sm:max-w-sm">
        <SheetTitle className="sr-only">Pak Clay Tiles menu</SheetTitle>
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="font-display text-lg text-primary">Pak Clay Tiles</span>
          <SheetClose render={<Button variant="ghost" size="icon" className="size-11" />}>
            <XIcon />
            <span className="sr-only">Close menu</span>
          </SheetClose>
        </div>

        <nav className="flex flex-1 flex-col overflow-y-auto px-4 pb-6">
          <SheetClose nativeButton={false} render={<Link to="/tiles" className={cn(rowClass, "text-primary")} />}>
            All tiles
          </SheetClose>

          {isLoading ? (
            <div className="flex flex-col gap-2 py-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-11 w-full" />
              ))}
            </div>
          ) : (
            <Accordion value={open} onValueChange={(v) => setOpen((v as string[]).slice(-1))}>
              {GROUPS.map((g) => {
                const options = facetOptions(products, g.key)
                if (options.length === 0) return null
                return (
                  <AccordionItem key={g.key} value={g.key}>
                    <AccordionTrigger className="min-h-12 text-base font-medium">{g.title}</AccordionTrigger>
                    <AccordionContent>
                      <ul className="grid grid-cols-2 gap-x-4 pb-3">
                        {options.map((o) => (
                          <li key={o.def.slug}>
                            <SheetClose
                              nativeButton={false}
                              render={<Link to={o.path} className="flex min-h-10 items-center text-sm text-ink/75 hover:text-primary" />}
                            >
                              {o.def.label.replace(/ Tiles$/, "")}
                            </SheetClose>
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </Accordion>
          )}

          <SheetClose nativeButton={false} render={<Link to="/blog" className={rowClass} />}>
            <NewspaperIcon className="size-[18px] text-muted-foreground" /> Blog
          </SheetClose>
          <SheetClose nativeButton={false} render={<Link to="/tile-calculator" className={rowClass} />}>
            <CalculatorIcon className="size-[18px] text-muted-foreground" /> Tile calculator
          </SheetClose>
          <SheetClose nativeButton={false} render={<Link to="/contact" className={rowClass} />}>
            <MapPinIcon className="size-[18px] text-muted-foreground" /> Stores in Lahore and Islamabad
          </SheetClose>
          <a href={phone.href} className={rowClass}>
            <PhoneIcon className="size-[18px] text-muted-foreground" /> Call {phone.display}
          </a>

          <Button
            className="mt-5 h-12 w-full gap-2 text-base"
            nativeButton={false}
            render={<a href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noreferrer" />}
          >
            <WhatsAppIcon className="size-5" /> Chat on WhatsApp
          </Button>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
