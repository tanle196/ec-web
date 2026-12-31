"use client";

import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { HeroBannerCarousel } from "@/components/banners/hero-banner-carousel";
import { Container } from "@/components/commons/container";
import { ProductImage } from "@/components/commons/product-image";
import type { Product } from "@/components/commons/product-card";
import { useFormatPrice } from "@/hooks/use-formatters";
import { mapProductListItem } from "@/lib/api/mappers";
import { cn } from "@/lib/utils";
import { useBanners } from "@/queries/banners";
import { useFeaturedProducts } from "@/queries/products";
import { useTranslations } from "next-intl";

/** One featured product; `large` when it stands in for the hero banners. */
function ProductWidget({
  product,
  large = false,
  dark = false,
}: {
  product: Product;
  large?: boolean;
  dark?: boolean;
}) {
  const t = useTranslations("home.heroWidgets");
  const formatPrice = useFormatPrice();
  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn(
        "group flex min-w-0 flex-1 items-center gap-5 overflow-hidden rounded-md p-6 no-underline lg:p-8",
        large ? "h-64 lg:h-[520px] lg:p-14" : "min-h-[200px] lg:min-h-0",
        dark ? "bg-gray-900" : "bg-gray-50",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <h3
          className={cn(
            "line-clamp-3 leading-tight font-semibold",
            large ? "text-[clamp(28px,4vw,48px)]" : "text-heading-3",
            dark ? "text-white" : "text-gray-900",
          )}
        >
          {product.name}
        </h3>
        <p
          className={cn(
            "text-body-lg font-semibold",
            dark ? "text-warning-500" : "text-secondary-500",
          )}
        >
          {formatPrice(product.price)}
        </p>
        <span className="inline-flex h-12 w-fit items-center gap-2 rounded-sm bg-primary-500 px-6 text-body-sm font-bold tracking-[0.168px] whitespace-nowrap text-white uppercase transition-colors group-hover:bg-primary-600">
          {t("shopNow")}
          <ArrowRight size={18} strokeWidth={2} aria-hidden />
        </span>
      </div>
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-sm",
          large ? "h-full w-2/5" : "h-32 w-32 lg:h-36 lg:w-36",
        )}
      >
        <ProductImage
          src={product.img}
          alt=""
          fill
          className="object-contain"
          priority={large}
        />
      </div>
    </Link>
  );
}

/** Hero banners from the admin next to two featured products. */
export function HeroWidgets() {
  const t = useTranslations("home.heroWidgets");
  const banners = useBanners("hero");
  const featured = useFeaturedProducts();

  const products = (featured.data?.data ?? []).map(mapProductListItem);
  // Without banners the first featured product takes their place
  const hasBanners = banners.isPending || !!banners.data?.length;
  const main = hasBanners ? undefined : products[0];
  const side = hasBanners ? products.slice(0, 2) : products.slice(1, 3);

  if (!hasBanners && !featured.isPending && !main) return null;

  return (
    <section aria-label={t("sectionAria")}>
      <Container className="py-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          <HeroBannerCarousel
            fallback={main && <ProductWidget product={main} large />}
          />
          {featured.isPending ? (
            <div className="h-[424px] shrink-0 animate-pulse rounded-md bg-gray-100 lg:h-[520px] lg:w-[424px]" />
          ) : (
            side.length > 0 && (
              <div className="flex shrink-0 flex-col gap-6 lg:h-[520px] lg:w-[424px]">
                {side.map((product, i) => (
                  <ProductWidget
                    key={product.id}
                    product={product}
                    dark={i === 0}
                  />
                ))}
              </div>
            )
          )}
        </div>
      </Container>
    </section>
  );
}
