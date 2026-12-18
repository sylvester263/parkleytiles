# Pak Clay Tiles — storefront (pakclaytiles.com, placeholder)

Fourth website for the Pak Clay / PAKTILES client. **Front end only**: it reads the **same Supabase database** as
pakclay.com, and all content is managed in the **pakclay.com admin** (any `/admin` URL on this site forwards there).
Products, categories, lifestyle tiles, blog posts and videos added in that admin show up here automatically.

"Pak Clay Tiles" and `pakclaytiles.com` are working names until the client confirms the real brand and domain. To
rename: `src/lib/site.ts` (SITE_NAME / SITE_URL), `src/components/brand/brand-logo.tsx`, `src/lib/sub-brands.ts`,
`index.html`, and `VITE_SITE_URL` in `.env`.

## Design
- Modeled on icestoneceramica.com: light utility strip (showroom hours, bulk orders, blog, WhatsApp), white header
  (logo, search, call, stores, calculator), solid blue bar with the "All Tiles" mega menu + category quick links.
- Home page section order follows the reference, but every card grid shows **3 big photos per row** (the reference
  shows 6 small ones): hero → Explore Categories → Shop Tiles for Every Space → Khaprail feature banner → Shop by
  Design → builders/bulk band → tiles guide (Read more) → FAQ (FAQPage schema) → Tile Guides (blog) → tile calculator.
  Sections live in `src/components/home-ice/`.
- Category / listing pages: rounded blue title box with quick links, root-category pills, filter sidebar, white
  rounded product cards. **No prices anywhere** — "Get a sample" (WhatsApp) instead, same as pakclay.com.
- Product page: the pakclay.com (khaprail-website) product page, copied unchanged.
- New page: `/tile-calculator` (area + 10% wastage + tile count, sizes taken from the real catalogue).
- Palette (src/index.css :root): blue #1F4F8C, deep blue #173D6E, ink #14223A, ice wash #EEF4FA, footer #121821.

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm run build && npm start   # production (Express server in server/, serves AI chat + sitemap too)

`.env` uses the same Supabase URL/keys as pakclay.com. Set `SITE_URL=https://<final-domain>` on the host so canonical
URLs, sitemap and robots.txt use this domain.

© SylJo Tech 2026
