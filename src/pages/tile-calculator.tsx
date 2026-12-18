import { Link } from "react-router-dom"
import { ChevronRightIcon } from "lucide-react"
import { useDocumentHead } from "@/hooks/use-document-head"
import { TileCalculator, TILE_SIZES } from "@/components/home-ice/tile-calculator"
import { buildWhatsAppUrl } from "@/lib/whatsapp"

/** /tile-calculator: the full-page version of the home quick estimate. */
export function TileCalculatorPage() {
  useDocumentHead({
    title: "Tile Calculator: How Many Tiles Do I Need?",
    description: "Enter your room's length and width, pick a tile size, and get the area with 10% extra and the number of tiles you need. Free, instant tile estimate.",
    path: "/tile-calculator",
  })
  return (
    <main className="flex-1 bg-ice">
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-16 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-ink hover:underline">
            Home
          </Link>
          <ChevronRightIcon className="size-3" />
          <span className="text-ink">Tile calculator</span>
        </nav>
        <div className="grid gap-10 lg:grid-cols-[1fr_28rem]">
          <div>
            <h1 className="font-display text-4xl leading-tight text-ink sm:text-5xl">Tile calculator</h1>
            <p className="mt-4 max-w-xl text-muted-foreground">
              Measure the floor, wall or roof area in feet, choose a tile size, and we'll work out how many tiles you need. We add 10% for
              cutting and breakage, which is standard practice for clay tiles.
            </p>
            <h2 className="mt-10 text-lg font-bold text-ink">Tiles per square foot</h2>
            <div className="mt-3 overflow-hidden rounded-xl border border-border bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-secondary text-ink">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Tile size</th>
                    <th className="px-4 py-3 font-semibold">Tiles per sq ft</th>
                    <th className="px-4 py-3 font-semibold">Tiles per 100 sq ft (+10%)</th>
                  </tr>
                </thead>
                <tbody>
                  {TILE_SIZES.map((s) => {
                    const per = 144 / (s.w * s.h)
                    return (
                      <tr key={s.label} className="border-t border-border">
                        <td className="px-4 py-2.5 font-medium text-ink">{s.label}</td>
                        <td className="px-4 py-2.5">{per.toFixed(2)}</td>
                        <td className="px-4 py-2.5">{Math.ceil(110 * per)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Need a price?{" "}
              <a href={buildWhatsAppUrl("Hi, I used the tile calculator. Could you send me a price?")} target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">
                Send your estimate on WhatsApp
              </a>{" "}
              and we'll quote you directly.
            </p>
          </div>
          <TileCalculator className="self-start lg:sticky lg:top-40" />
        </div>
      </div>
    </main>
  )
}
