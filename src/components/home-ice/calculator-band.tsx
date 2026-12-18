import { Link } from "react-router-dom"
import { ArrowRightIcon } from "lucide-react"
import { HERITAGE_IMAGE_JPG, HERITAGE_IMAGE_WEBP_SRCSET, HERITAGE_IMAGE_WIDTH, HERITAGE_IMAGE_HEIGHT } from "@/lib/heritage-image"
import { buildWhatsAppUrl } from "@/lib/whatsapp"
import { TileCalculator } from "./tile-calculator"

/** Dark photo band: headline + CTAs on the left, the live quick-estimate card on the right. */
export function CalculatorBand() {
  return (
    <section className="relative overflow-hidden bg-hero text-white">
      <picture>
        <source srcSet={HERITAGE_IMAGE_WEBP_SRCSET} sizes="100vw" type="image/webp" />
        <img src={HERITAGE_IMAGE_JPG} alt="" width={HERITAGE_IMAGE_WIDTH} height={HERITAGE_IMAGE_HEIGHT} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b1626] via-[#0b1626]/85 to-[#0b1626]/50" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_26rem] lg:items-center lg:py-20">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-primary-on-dark uppercase">Tile calculator</p>
          <h2 className="mt-3 font-display text-4xl leading-[1.08] sm:text-5xl">
            Calculate Tiles in Seconds.
            <br />
            <span className="text-primary-on-dark">Buy the Right Amount.</span>
          </h2>
          <p className="mt-5 max-w-lg text-white/85">Know exactly how many tiles you need for your room, roof or courtyard. Save money and cut waste.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/tile-calculator" className="inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-ink hover:bg-white/90">
              Open Tile Calculator <ArrowRightIcon className="size-4" />
            </Link>
            <a
              href={buildWhatsAppUrl("Hi, I've measured my area. Could you send me a price for the tiles I need?")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center rounded-lg border border-white/60 px-6 text-sm font-semibold text-white hover:bg-white/10"
            >
              Get a price on WhatsApp
            </a>
          </div>
        </div>
        <TileCalculator compact />
      </div>
    </section>
  )
}
