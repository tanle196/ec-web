"use client";

import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/commons/container";
import { ProductCard } from "@/components/commons/product-card";
import { mapProductListItem } from "@/lib/api/mappers";
import { useFeaturedProducts } from "@/queries/products";
import { useTranslations } from "next-intl";

/** Products marked as featured in the admin; hidden when there are none. */
export function FeaturedGrid() {
  const t = useTranslations("featured");
  const { data, isPending } = useFeaturedProducts();
  const products = data?.data ?? [];

  if (!isPending && products.length === 0) return null;

  return (
    <section className="bg-white py-18">
      <Container>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-heading-3 font-semibold text-gray-900">
            {t("title")}
          </h2>
          <Link
            href="/search"
            className="flex items-center gap-2 text-body-sm font-semibold whitespace-nowrap text-primary-500"
          >
            {t("browseAll")}{" "}
            <ArrowRight size={18} strokeWidth={2} aria-hidden />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {isPending
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-3/4 animate-pulse rounded-[12px] bg-gray-100"
                />
              ))
            : products.map((p) => (
                <ProductCard key={p.id} product={mapProductListItem(p)} />
              ))}
        </div>
      </Container>
    </section>
  );
}
