"use client";

import { useProducts } from "@/queries/products";
import { mapProductListItem } from "@/lib/api/mappers";
import { ProductGrid } from "@/components/commons/product-grid";
import { SectionHeader } from "@/components/commons/section-header";
import { Container } from "@/components/commons/container";
import { useTranslations } from "next-intl";

function ProductRowSkeleton() {
  return (
    <div className="grid grid-cols-5 gap-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="aspect-3/4 animate-pulse rounded-[12px] border border-border-light bg-white p-2"
        />
      ))}
    </div>
  );
}

export function FeaturedProducts() {
  const t = useTranslations("home.featuredProducts");
  const featured = useProducts({
    isFeatured: true,
    status: "published",
    limit: 7,
  });
  const latest = useProducts({ status: "published", limit: 5 });

  const featuredProducts = featured.data?.data.map(mapProductListItem) ?? [];
  const latestProducts = latest.data?.data.map(mapProductListItem) ?? [];

  return (
    <>
      <Container size="wide" className="pt-16">
        <SectionHeader
          eyebrow={t("featuredEyebrow")}
          title={t("featuredTitle")}
          action={t("viewAll")}
          href="/search"
        />
        {featured.isLoading ? (
          <ProductRowSkeleton />
        ) : featuredProducts.length > 0 ? (
          <ProductGrid products={featuredProducts} />
        ) : (
          <p className="py-8 text-[14px] text-text-secondary">
            {t("noFeatured")}
          </p>
        )}
      </Container>

      <Container size="wide" className="pt-16">
        <SectionHeader
          eyebrow={t("latestEyebrow")}
          title={t("latestTitle")}
          action={t("viewMore")}
          href="/search"
        />
        {latest.isLoading ? (
          <ProductRowSkeleton />
        ) : latestProducts.length > 0 ? (
          <ProductGrid products={latestProducts} />
        ) : (
          <p className="py-8 text-[14px] text-text-secondary">
            {t("noProducts")}
          </p>
        )}
      </Container>
    </>
  );
}
