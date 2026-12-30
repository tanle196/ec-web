"use client";

import type { ProductResponseDto } from "@/api/main";
import { ProductImage } from "@/components/commons/product-image";
import { useFormatPrice } from "@/hooks/use-formatters";
import { Link } from "@/i18n/navigation";
import { mapProductResponse } from "@/lib/api/mappers";

export function ViewedProductCard({
  product,
}: {
  product: ProductResponseDto;
}) {
  const formatPrice = useFormatPrice();
  const { slug, name, img, price } = mapProductResponse(product);

  return (
    <Link
      href={`/products/${slug}`}
      className="flex min-w-0 flex-col gap-3 rounded-[4px] border border-gray-100 bg-white p-3 no-underline transition-shadow hover:shadow-md sm:p-4"
    >
      <ProductImage
        src={img}
        alt=""
        width={240}
        height={160}
        className="h-40 w-full rounded-[2px] bg-gray-50 object-contain"
      />
      <p className="line-clamp-2 text-[14px] leading-5 font-medium wrap-anywhere text-gray-900">
        {name}
      </p>
      <p className="mt-auto text-[16px] font-bold text-gray-900">
        {formatPrice(price)}
      </p>
    </Link>
  );
}

/** Placeholder with the same height as a card, so the page does not jump. */
export function ViewedProductSkeleton() {
  return (
    <div
      aria-hidden
      className="h-63 animate-pulse rounded-[4px] border border-gray-100 bg-gray-50"
    />
  );
}
