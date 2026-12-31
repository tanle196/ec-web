"use client";

import { Link } from "@/i18n/navigation";
import { Container } from "@/components/commons/container";
import { ProductImage } from "@/components/commons/product-image";
import { useFormatPrice } from "@/hooks/use-formatters";
import { mapProductListItem } from "@/lib/api/mappers";
import { useProducts } from "@/queries/products";
import { useTranslations } from "next-intl";

/** The latest products (the API lists newest first); hidden when none. */
export function NewArrivals() {
  const t = useTranslations("home.newArrivals");
  const formatPrice = useFormatPrice();
  const { data } = useProducts({ status: "published", limit: 8 });
  const products = (data?.data ?? []).map(mapProductListItem);

  if (products.length === 0) return null;

  return (
    <section className="bg-white py-18">
      <Container>
        <h2 className="mb-6 text-heading-3 font-semibold text-gray-900">
          {t("title")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="flex items-center gap-3 rounded-sm border border-gray-100 bg-white p-3 no-underline transition-colors hover:border-gray-300"
            >
              <ProductImage
                src={product.img}
                alt=""
                width={80}
                height={80}
                className="h-20 w-20 shrink-0 object-contain"
              />
              <div className="flex min-w-0 flex-col gap-2">
                <p className="line-clamp-2 text-body-sm leading-5 text-gray-900">
                  {product.name}
                </p>
                <span className="text-body-sm font-semibold text-secondary-500">
                  {formatPrice(product.price)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
