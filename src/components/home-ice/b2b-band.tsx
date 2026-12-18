import { FactoryIcon, HandCoinsIcon, PackageCheckIcon, PhoneIcon, TruckIcon } from "lucide-react"
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon"
import { CONTACT_PHONES } from "@/lib/contact-info"
import { buildWhatsAppUrl } from "@/lib/whatsapp"
import { HERO_IMAGE_JPG, HERO_IMAGE_WEBP_SRCSET, HERO_IMAGE_WIDTH, HERO_IMAGE_HEIGHT } from "@/lib/hero-image"

const PROJECT_TYPES = ["Housing societies", "Villas", "Farmhouses", "Hotels", "Offices", "Schools", "Mosques"]

// Only claims the business already makes elsewhere on its sites: it is the
// manufacturer, it gives free samples, and it quotes bulk orders directly.
const POINTS = [
  { icon: FactoryIcon, title: "Direct from our kiln", body: "Your order is made and loaded at our Lahore factory, with no middlemen in between." },
  { icon: HandCoinsIcon, title: "Project pricing", body: "Ask for a bulk quote for builders, contractors and architects." },
  { icon: PackageCheckIcon, title: "Free samples first", body: "Check colour and finish on site before you place the full order." },
  { icon: TruckIcon, title: "Loaded for your site", body: "Tell us your city and quantity, and we'll arrange loading and delivery with you." },
]

/** Dark photo band for builders and projects, with WhatsApp / call CTAs and four benefit cards. */
export function B2BBand() {
  const phone = CONTACT_PHONES[0]
  return (
    <section className="relative overflow-hidden bg-hero text-white">
      <picture>
        <source srcSet={HERO_IMAGE_WEBP_SRCSET} sizes="100vw" type="image/webp" />
        <img src={HERO_IMAGE_JPG} alt="" width={HERO_IMAGE_WIDTH} height={HERO_IMAGE_HEIGHT} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-35" />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b1626] via-[#0b1626]/85 to-[#0b1626]/60" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-20">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-primary-on-dark uppercase">For builders &amp; projects</p>
          <h2 className="mt-3 font-display text-4xl leading-[1.08] sm:text-5xl">
            Bulk Orders, Loaded
            <br />
            Direct From the Factory.
          </h2>
          <p className="mt-5 max-w-lg text-white/85">
            Building homes, a housing society or a commercial project? Get factory-direct clay and terracotta tiles at project rates.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {PROJECT_TYPES.map((type) => (
              <li key={type} className="rounded-full border border-white/30 px-3.5 py-1.5 text-xs font-medium text-white/90">
                {type}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={buildWhatsAppUrl("Hi, I'd like a project / bulk quote for tiles.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              <WhatsAppIcon className="size-4" /> Get a project quote
            </a>
            <a href={phone.href} className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/60 px-6 text-sm font-semibold text-white hover:bg-white/10">
              <PhoneIcon className="size-4" /> Talk to our team
            </a>
          </div>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {POINTS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-xl bg-white/95 p-6 text-ink shadow-lg">
              <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-white">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-bold">{title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
