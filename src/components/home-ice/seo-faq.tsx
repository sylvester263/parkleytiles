import { useState } from "react"
import { Link } from "react-router-dom"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { JsonLd } from "@/components/seo/json-ld"
import { CONTACT_HOURS, CONTACT_LOCATIONS, CONTACT_PHONES } from "@/lib/contact-info"
import { WHATSAPP_DISPLAY_NUMBER } from "@/lib/whatsapp"
import { cn } from "@/lib/utils"

const SPACE_GUIDE = [
  { space: "Roof", works: "Khaprail (barrel) clay roof tiles over a waterproofed slab: they keep top floors cooler in summer." },
  { space: "Living room & bedroom", works: "Terracotta floor tiles in 8×8 or 12×12 inch, sealed for a soft matt finish." },
  { space: "Kitchen & bathroom walls", works: "Terracotta, ceramic or mosaic wall tiles. Mosaic floor tiles add grip in wet areas." },
  { space: "Outdoor, driveway & lawn", works: "Concrete otti and paver tiles, or terracotta outdoor floor tiles for courtyards." },
  { space: "Boundary walls & facades", works: "Terracotta jali and cement jali for airflow, shade and privacy." },
  { space: "Swimming pool", works: "Swimming pool tiles made for constant water contact." },
]

const SIZE_GUIDE = [
  { size: "3×3, 4×4 inch", use: "Mosaic, borders and small feature panels" },
  { size: "6×6, 8×8 inch", use: "Floors, walls and courtyards: the most popular terracotta sizes" },
  { size: "12×12 inch", use: "Larger rooms and outdoor floors, with fewer joints" },
  { size: "6×12, 8×4, 9×3 inch", use: "Brick-style wall cladding and facade strips" },
]

/** Long-form "Tiles in Pakistan" guide, collapsed behind "Read more" like the reference. */
export function SeoArticle() {
  const [open, setOpen] = useState(false)
  return (
    <section className="bg-white py-14 sm:py-16" aria-labelledby="tiles-guide">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <p className="text-center text-xs font-bold tracking-[0.2em] text-primary uppercase">Tiles in Pakistan</p>
        <h2 id="tiles-guide" className="mt-2 text-center font-display text-[1.75rem] leading-tight text-ink sm:text-[2.1rem]">
          Clay, Terracotta &amp; Khaprail Tiles from Lahore
        </h2>
        <div className={cn("relative mt-8 overflow-hidden text-[0.95rem] leading-relaxed text-ink/80", !open && "max-h-[22rem]")}>
          <h3 className="text-lg font-bold text-ink">Trusted tile maker in Lahore since 1982</h3>
          <p className="mt-3">
            Parkley Tiles makes and supplies clay roof tiles, terracotta floor and wall tiles, jali, concrete pavers and pool tiles
            for homeowners, architects, contractors and builders. Visit our showrooms in Lahore and Islamabad, hold the tile in your
            hand, and take a free sample home before you decide.
          </p>
          <h3 className="mt-7 text-lg font-bold text-ink">Which tile works where?</h3>
          <p className="mt-3">Most buyers start with one question: where will the tile go? This table is a good starting point.</p>
          <GuideTable head={["Space", "What usually works"]} rows={SPACE_GUIDE.map((r) => [r.space, r.works])} />
          <h3 className="mt-7 text-lg font-bold text-ink">Popular tile sizes</h3>
          <GuideTable head={["Size", "Best for"]} rows={SIZE_GUIDE.map((r) => [r.size, r.use])} />
          <h3 className="mt-7 text-lg font-bold text-ink">Before you buy: a quick checklist</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>Measure the area and add about 10% for cutting and breakage. The <Link to="/tile-calculator" className="font-semibold text-primary hover:underline">tile calculator</Link> does this for you.</li>
            <li>Ask for a free sample and check it in daylight, on site.</li>
            <li>Order the full quantity from one batch, because natural clay varies slightly in shade from batch to batch.</li>
            <li>For roofs and outdoor floors, plan sealing and a proper slope for drainage.</li>
          </ul>
          <h3 className="mt-7 text-lg font-bold text-ink">Our showrooms</h3>
          <ul className="mt-3 space-y-1.5">
            {CONTACT_LOCATIONS.map((l) => (
              <li key={l.label}>
                <strong className="text-ink">{l.label}:</strong> {l.address}
              </li>
            ))}
          </ul>
          {!open && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white to-transparent" />}
        </div>
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="h-11 rounded-lg border border-primary px-6 text-sm font-semibold text-primary hover:bg-secondary"
          >
            {open ? "Show less" : "Read more"}
          </button>
        </div>
      </div>
    </section>
  )
}

function GuideTable({ head, rows }: { head: [string, string]; rows: string[][] }) {
  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-border">
      <table className="w-full text-left text-sm">
        <thead className="bg-secondary text-ink">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t border-border">
              <td className="w-1/3 px-4 py-3 font-medium text-ink">{row[0]}</td>
              <td className="px-4 py-3">{row[1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const hours = CONTACT_HOURS.map((h) => `${h.days} ${h.hours}`).join(", ")

const FAQS = [
  {
    q: "What is Parkley Tiles?",
    a: "Parkley Tiles is a Lahore-based tile brand offering clay roof (khaprail) tiles, terracotta floor and wall tiles, jali, concrete pavers and pool tiles for homes and projects. The tiles are made in Lahore, where the workshop has been firing clay since 1982.",
  },
  {
    q: "Where are your showrooms?",
    a: `We have showrooms in Lahore (${CONTACT_LOCATIONS[0]?.address}) and Islamabad (${CONTACT_LOCATIONS[1]?.address}). Opening hours: ${hours}.`,
  },
  {
    q: "Can I get a free sample before ordering?",
    a: `Yes. Tap "Get a Sample" on any tile, or message us on WhatsApp at ${WHATSAPP_DISPLAY_NUMBER}, and we'll arrange a sample so you can check the colour and finish on site.`,
  },
  {
    q: "Why don't you show prices online?",
    a: "Clay tile prices depend on size, finish, quantity and delivery city, so we quote each order directly. Send us your tile and quantity on WhatsApp or call, and we'll give you a clear price.",
  },
  {
    q: "Do you supply builders, contractors and architects?",
    a: "Yes. We quote bulk and project orders for housing societies, villas, farmhouses, hotels, offices and schools, loaded directly from our factory.",
  },
  {
    q: "Which tiles are best for Pakistan's hot summers?",
    a: "Clay khaprail roof tiles and terracotta floor tiles are natural insulators and stay cooler underfoot than stone or vitrified tiles, which is why they're a traditional choice for Pakistani homes.",
  },
  {
    q: "What tile sizes do you have?",
    a: "Common sizes include 3×3, 4×4, 6×6, 8×8, 10×10 and 12×12 inch squares, plus 6×12, 8×4 and 9×3 inch strips for brick-style cladding. Each product page lists its exact size.",
  },
  {
    q: "How do I contact you?",
    a: `Call ${CONTACT_PHONES.map((p) => p.display).join(" or ")}, or message us on WhatsApp at ${WHATSAPP_DISPLAY_NUMBER}.`,
  },
]

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
}

/** "Your Questions Answered": accordion plus FAQPage structured data. */
export function HomeFaq() {
  return (
    <section className="bg-ice py-14 sm:py-16" aria-labelledby="home-faq">
      <JsonLd data={FAQ_JSON_LD} />
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <h2 id="home-faq" className="text-center font-display text-[1.75rem] leading-tight text-ink sm:text-[2.1rem]">
          Tiles in Pakistan: Your Questions Answered
        </h2>
        <Accordion className="mt-8 flex flex-col gap-3" defaultValue={["faq-0"]}>
          {FAQS.map((f, i) => (
            <AccordionItem key={f.q} value={`faq-${i}`} className="rounded-xl border border-border bg-white px-5 shadow-sm not-last:border-b">
              <AccordionTrigger className="py-4 text-[0.95rem] font-semibold text-ink hover:no-underline">{f.q}</AccordionTrigger>
              <AccordionContent className="pb-4 text-[0.92rem] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
