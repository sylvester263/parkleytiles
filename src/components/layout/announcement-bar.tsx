import { Link } from "react-router-dom"
import { ClockIcon, Building2Icon } from "lucide-react"
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon"
import { CONTACT_HOURS, CONTACT_LOCATIONS } from "@/lib/contact-info"
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from "@/lib/whatsapp"

// Light utility strip above the header (icestoneceramica.com): showroom
// hours on the left, bulk orders / blog / WhatsApp on the right. Hours and
// cities come from contact-info.ts so they never drift from the footer.
const CITIES = CONTACT_LOCATIONS.map((l) => l.label.replace(/\s*\[.*?\]\s*/g, "")).join(" & ")

export function AnnouncementBar() {
  const weekday = CONTACT_HOURS[0]
  return (
    <div className="hidden border-b border-border bg-topbar text-ink md:block">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4 text-xs sm:px-6">
        <p className="flex items-center gap-1.5 truncate text-ink/75">
          <ClockIcon className="size-3.5 shrink-0" />
          <span>
            Showrooms open <strong className="font-semibold text-ink">{weekday.hours}</strong> ({weekday.days}) · {CITIES}
          </span>
        </p>
        <nav aria-label="Quick links" className="flex shrink-0 items-center gap-5 font-medium">
          <Link to="/contact" className="flex items-center gap-1.5 hover:text-primary">
            <Building2Icon className="size-3.5" />
            Bulk &amp; builder orders
          </Link>
          <Link to="/blog" className="hover:text-primary">
            Blog
          </Link>
          <a href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-primary">
            <WhatsAppIcon className="size-3.5 text-[#25D366]" />
            WhatsApp
          </a>
        </nav>
      </div>
    </div>
  )
}
