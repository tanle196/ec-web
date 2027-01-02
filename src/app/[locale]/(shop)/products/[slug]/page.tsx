import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { productsControllerFindBySlug } from "@/api/main";
import { mainService } from "@/lib/api/client";
import { nullIfNotFound } from "@/lib/api/not-found";
import { PdpClient } from "./_components/pdp-client";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { Container } from "@/components/commons/container";
import type { Locale } from "@/i18n/routing";

// No React `cache()` wrapper needed: the API client now runs on native fetch,
// which Next.js already dedupes per render (same URL+options called from
// generateMetadata and the page below hits the network once).
function fetchProduct(slug: string) {
  return nullIfNotFound(
    mainService.request(productsControllerFindBySlug)({ path: { slug } }),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/products/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const product = await fetchProduct(slug);
  if (!product) return {};
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "product",
  });

  const primaryImage =
    product.images.find((i) => i.isPrimary) ?? product.images[0];

  return {
    title: t("metaTitle", { name: product.name }),
    description: t("metaDescription", { name: product.name }),
    alternates: { canonical: `/${locale}/products/${product.slug}` },
    openGraph: primaryImage ? { images: [primaryImage.url] } : undefined,
  };
}

export default async function ProductDetailPage({
  params,
}: PageProps<"/[locale]/products/[slug]">) {
  const { slug } = await params;
  const product = await fetchProduct(slug);
  if (!product) notFound();
  const t = await getTranslations("product");
  const tCommon = await getTranslations("common");

  return (
    <div className="min-h-screen bg-muted">
      <Container className="py-6 pb-20">
        <PageBreadcrumb
          items={[
            { label: tCommon("home"), href: "/" },
            { label: t("breadcrumb"), href: "/search" },
            { label: product.name },
          ]}
        />
        <PdpClient product={product} />
      </Container>
    </div>
  );
}
