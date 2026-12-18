import { Link } from "react-router-dom"
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react"
import { BrandLogo } from "@/components/brand/brand-logo"
import { CONTACT_EMAIL, CONTACT_HOURS, CONTACT_LOCATIONS, CONTACT_PHONES } from "@/lib/contact-info"
import { SOCIAL_LINKS } from "@/lib/social-links"
import { SUB_BRANDS } from "@/lib/sub-brands"
import { useLinkableCategories } from "@/hooks/use-linkable-categories"
import { getCategoryChildren, getRootCategories } from "@/lib/category-tree"

const COPYRIGHT = `© ${new Date().getFullYear()} Parkley Tiles · Part of PAKTILES.COM. All rights reserved.`

/**
 * Dark footer (icestoneceramica.com): brand + four link columns, then a
 * "Browse all tiles" index of every category that has products, grouped
 * under its root category. Fully data-driven from the shared database.
 */
export function SiteFooter() {
  const { categories } = useLinkableCategories()
  const roots = getRootCategories(categories)

  return (
    <footer className="mt-auto bg-navy text-white/75">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1.2fr_1fr_1fr_1fr]">
          <div>
            <span className="inline-block rounded-lg bg-white px-3 py-2">
              <BrandLogo />
            </span>
            <p className="mt-5 max-w-xs text-sm leading-relaxed">
              Clay, terracotta and khaprail tiles made in Lahore since 1982. Showrooms in Lahore &amp; Islamabad. Part of the PAKTILES.COM family.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {SOCIAL_LINKS.map(({ label, url, Icon }) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-lg bg-white/10 text-white outline-none transition-colors hover:bg-primary focus-visible:ring-2 focus-visible:ring-white/50"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <FooterColumn title="Get In Touch">
            {CONTACT_PHONES.map((p) => (
              <a key={p.href} href={p.href} className="flex items-center gap-2 hover:text-white">
                <PhoneIcon className="size-4 shrink-0 text-primary-on-dark" /> {p.display}
              </a>
            ))}
            <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-2 hover:text-white">
              <MailIcon className="size-4 shrink-0 text-primary-on-dark" /> {CONTACT_EMAIL}
            </a>
            {CONTACT_LOCATIONS.map((l) => (
              <p key={l.label} className="flex gap-2">
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary-on-dark" />
                <span>
                  <span className="text-white">{l.label}:</span> {l.address}
                </span>
              </p>
            ))}
            {CONTACT_HOURS.map((h) => (
              <p key={h.days} className="flex items-center gap-2">
                <ClockIcon className="size-4 shrink-0 text-primary-on-dark" /> {h.days}: {h.hours}
              </p>
            ))}
          </FooterColumn>

          <FooterColumn title="Useful Links">
            <Link to="/about" className="hover:text-white">About Us</Link>
            <Link to="/products" className="hover:text-white">All Tiles</Link>
            <Link to="/new-arrivals" className="hover:text-white">New Arrivals</Link>
            <Link to="/blog" className="hover:text-white">Blog</Link>
            <Link to="/videos" className="hover:text-white">Videos</Link>
            <Link to="/contact" className="hover:text-white">Contact Us</Link>
          </FooterColumn>

          <FooterColumn title="Tools">
            <Link to="/tile-calculator" className="hover:text-white">Tile Calculator</Link>
            <Link to="/downloads" className="hover:text-white">Catalogue Download</Link>
            <Link to="/search" className="hover:text-white">Search Tiles</Link>
            <Link to="/best-sellers" className="hover:text-white">Best Sellers</Link>
          </FooterColumn>

          <FooterColumn title="Our Brands">
            {SUB_BRANDS.map((brand) =>
              brand.isCurrent ? (
                <span key={brand.name} className="font-medium text-white">{brand.name}</span>
              ) : (
                // nofollow: sister sites share one owner and catalogue, so these
                // links are for visitors, not for passing ranking signals.
                <a key={brand.name} href={brand.url} target="_blank" rel="nofollow noopener noreferrer" className="hover:text-white">
                  {brand.name}
                </a>
              )
            )}
          </FooterColumn>
        </div>

        {roots.length > 0 && (
          <div className="mt-12 border-t border-white/10 pt-10">
            <p className="text-xs font-bold tracking-[0.2em] text-primary-on-dark uppercase">Browse all tiles</p>
            <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {roots.map((root) => {
                const children = getCategoryChildren(categories, root.id)
                return (
                  <div key={root.id}>
                    <Link to={`/categories/${root.slug}`} className="text-sm font-bold text-white hover:underline">
                      {root.name}
                    </Link>
                    {children.length > 0 && (
                      <ul className="mt-3 space-y-2 text-[0.82rem]">
                        {children.map((child) => (
                          <li key={child.id}>
                            <Link to={`/categories/${child.slug}`} className="hover:text-white">
                              {child.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-white/55">{COPYRIGHT}</div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-4 text-base font-bold text-white">{title}</p>
      <div className="flex flex-col gap-2.5 text-sm">{children}</div>
    </div>
  )
}
