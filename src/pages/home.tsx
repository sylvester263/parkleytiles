import { useDocumentHead } from "@/hooks/use-document-head"
import { DeferredSection } from "@/components/shared/deferred-section"
import { HomeHero } from "@/components/home-stile/home-hero"
import { ExploreCategories, ShopByDesign, ShopForEverySpace } from "@/components/home-ice/category-sections"
import { FeatureBanner } from "@/components/home-ice/feature-banner"
import { B2BBand } from "@/components/home-ice/b2b-band"
import { SeoArticle, HomeFaq } from "@/components/home-ice/seo-faq"
import { BlogCards } from "@/components/home-ice/blog-cards"
import { CalculatorBand } from "@/components/home-ice/calculator-band"

// Pak Clay Tiles home page: section order follows icestoneceramica.com,
// hero → Explore Categories → Shop Tiles for Every Space → feature banner →
// Shop by Design → builders band → tiles guide → FAQ → guides → calculator.
// Every card grid shows THREE big photos per row (the reference shows six
// small ones). All data comes from the shared pakclay.com database, so
// anything added in that admin appears here too; empty sections hide.
export function Home() {
  useDocumentHead({
    title: "Pak Clay Tiles: Clay, Terracotta & Khaprail Tiles in Lahore & Islamabad",
    fullTitle: true,
    description:
      "Shop khaprail roof tiles, terracotta floor and wall tiles, jali, pavers and pool tiles from Lahore. Visit our Lahore & Islamabad showrooms or get a free sample on WhatsApp.",
    path: "/",
  })
  return (
    <main className="flex-1">
      <HomeHero />
      <ExploreCategories />
      <DeferredSection>
        <ShopForEverySpace />
      </DeferredSection>
      <DeferredSection>
        <FeatureBanner />
      </DeferredSection>
      <DeferredSection>
        <ShopByDesign />
      </DeferredSection>
      <DeferredSection>
        <B2BBand />
      </DeferredSection>
      <DeferredSection>
        <SeoArticle />
      </DeferredSection>
      <DeferredSection>
        <HomeFaq />
      </DeferredSection>
      <DeferredSection>
        <BlogCards />
      </DeferredSection>
      <DeferredSection>
        <CalculatorBand />
      </DeferredSection>
    </main>
  )
}
