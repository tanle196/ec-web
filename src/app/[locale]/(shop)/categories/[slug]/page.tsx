import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  categoriesControllerFindBySlug,
  productsControllerFindAll,
} from "@/api/main";
import { mainService } from "@/lib/api/client";
import { mapProductListItem } from "@/lib/api/mappers";
import { nullIfNotFound } from "@/lib/api/not-found";
import { CategoryHero } from "../_sections/category-hero";
import { ProductRow } from "../_sections/product-row";
import { TrustStrip } from "../_sections/trust-strip";
import type { Locale } from "@/i18n/routing";

// No React `cache()` wrapper needed: the API client now runs on native fetch,
// which Next.js already dedupes per render (same URL+options called from
// generateMetadata and the page below hits the network once).
function fetchCategory(slug: string) {
  return nullIfNotFound(
    mainService.request(categoriesControllerFindBySlug)({ path: { slug } }),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/categories/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const category = await fetchCategory(slug);
  if (!category) return {};
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "category",
  });
  return {
    title: t("metaTitle", { name: category.name }),
    description: category.description
      ? String(category.description)
      : undefined,
    alternates: { canonical: `/${locale}/categories/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: PageProps<"/[locale]/categories/[slug]">) {
  const { slug } = await params;
  const category = await fetchCategory(slug);
  if (!category) notFound();
  const t = await getTranslations("category");

  const products = await mainService.request(productsControllerFindAll)({
    query: { category_id: category.id, status: "published", limit: 20 },
  });
  const items = products.data.map(mapProductListItem);

  return (
    <div className="bg-cream min-h-screen pb-20">
      <CategoryHero category={category} />

      {items.length > 0 && (
        <ProductRow
          products={items}
          eyebrow={t("eyebrow")}
          title={t("allOf", { name: category.name })}
          action={t("viewAll")}
          href={`/search?category=${category.slug}`}
        />
      )}

      <TrustStrip />
    </div>
  );
}
