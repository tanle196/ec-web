import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BannerPopup } from "@/components/banners/banner-popup";
import { HeroWidgets } from "./_sections/hero-widgets";
import { FeaturesBar } from "./_sections/features-bar";
import { BestDeals } from "./_sections/best-deals";
import { ShopCategories } from "./_sections/shop-categories";
import { FeaturedGrid } from "./_sections/featured-grid";
import { PromoBanners } from "./_sections/promo-banners";
import { MiniLists } from "./_sections/mini-lists";
import { LatestNews } from "./_sections/latest-news";
import { NewsletterSection } from "./_sections/newsletter-section";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "home",
  });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default function HomePage() {
  return (
    <div className="bg-white">
      <HeroWidgets />
      <FeaturesBar />
      <BestDeals />
      <ShopCategories />
      <FeaturedGrid />
      <PromoBanners />
      <MiniLists />
      <LatestNews />
      <NewsletterSection />
      <BannerPopup />
    </div>
  );
}
