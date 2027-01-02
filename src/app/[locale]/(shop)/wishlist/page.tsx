"use client";

import { Link } from "@/i18n/navigation";
import { useQueries } from "@tanstack/react-query";
import { productsControllerFindOne } from "@/api/main";
import { mainService } from "@/lib/api/client";
import { productKeys } from "@/queries/products";
import { isNotFound } from "@/lib/api/not-found";
import { useAddToCart } from "@/queries/cart";
import { useAuth } from "@/hooks/use-auth";
import { useGuestCart } from "@/hooks/use-guest-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { ProductImage } from "@/components/commons/product-image";
import type { ProductResponseDto } from "@/api/main";
import { Container } from "@/components/commons/container";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { useTranslations } from "next-intl";
import { useFormatPrice } from "@/hooks/use-formatters";

function getStockInfo(product: ProductResponseDto) {
  return product.variants.reduce((s, v) => s + v.stock, 0) > 0;
}

function getImage(product: ProductResponseDto) {
  return (
    product.images.find((img) => img.isPrimary)?.url ??
    product.images[0]?.url ??
    "/no-image.svg"
  );
}

function AddToCartBtn({ product }: { product: ProductResponseDto }) {
  const addToCart = useAddToCart();
  const { isLoggedIn } = useAuth();
  const guestCart = useGuestCart();
  const t = useTranslations("wishlist");
  const inStock = getStockInfo(product);
  const firstVariant = product.variants[0];

  return (
    <button
      disabled={!firstVariant || !inStock || addToCart.isPending}
      onClick={() => {
        if (!firstVariant) return;
        if (isLoggedIn) {
          addToCart.mutate({ variant_id: firstVariant.id, quantity: 1 });
          return;
        }
        guestCart.addItem({
          variantId: firstVariant.id,
          productSlug: product.slug,
          name: product.name,
          variantName: firstVariant.name,
          price: firstVariant.price,
          image: getImage(product),
          stock: firstVariant.stock,
        });
      }}
      className={`flex h-12 items-center gap-2 rounded-xs px-6 text-[13px] font-bold tracking-wide text-white uppercase transition-opacity ${
        inStock
          ? "cursor-pointer bg-[#fa8232] hover:opacity-90"
          : "cursor-not-allowed bg-[#adb7bc]"
      }`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="8" cy="21" r="1" />
        <circle cx="19" cy="21" r="1" />
        <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
      </svg>
      {addToCart.isPending ? t("adding") : t("addToCart")}
    </button>
  );
}

function RemoveBtn({ onClick }: { onClick: () => void }) {
  const t = useTranslations("wishlist");
  return (
    <button
      onClick={onClick}
      className="flex h-6 w-6 cursor-pointer items-center justify-center border-0 bg-transparent text-[#adb7bc] transition-colors hover:text-[#ee5858]"
      aria-label={t("remove")}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    </button>
  );
}

function WishlistRow({
  product,
  onRemove,
}: {
  product: ProductResponseDto;
  onRemove: () => void;
}) {
  const t = useTranslations("wishlist");
  const formatPrice = useFormatPrice();
  const inStock = getStockInfo(product);
  const firstVariant = product.variants[0];
  const price = firstVariant?.price ?? product.basePrice;

  return (
    <div className="flex items-center gap-6 border-b border-[#e4e7e9] py-4 last:border-b-0">
      {/* Product: image + name */}
      <div className="flex min-w-0 flex-1 items-center gap-4 pr-4">
        <div className="h-18 w-18 flex-none overflow-hidden rounded-xs bg-[#f2f4f5]">
          <ProductImage
            src={getImage(product)}
            alt={product.name}
            width={72}
            height={72}
            className="h-full w-full object-cover"
          />
        </div>
        <p className="line-clamp-3 text-[14px] leading-5 text-gray-700">
          {product.name}
        </p>
      </div>

      {/* Price */}
      <div className="flex w-48 flex-none items-center gap-2.5">
        <span className="text-[14px] font-medium text-[#191c1f]">
          {formatPrice(price)}
        </span>
      </div>

      {/* Stock Status */}
      <div className="w-44 flex-none">
        <span
          className={`text-[14px] font-semibold uppercase ${
            inStock ? "text-[#2db224]" : "text-[#ee5858]"
          }`}
        >
          {inStock ? t("inStock") : t("outOfStock")}
        </span>
      </div>

      {/* Actions */}
      <div className="flex flex-none items-center gap-6">
        <AddToCartBtn product={product} />
        <RemoveBtn onClick={onRemove} />
      </div>
    </div>
  );
}

export default function WishlistPage() {
  const wishlist = useWishlist();
  const t = useTranslations("wishlist");
  const tCommon = useTranslations("common");

  const results = useQueries({
    queries: wishlist.productIds.map((id) => ({
      queryKey: productKeys.detail(id),
      queryFn: () =>
        mainService.request(productsControllerFindOne)({ path: { id } }),
      retry: (failures: number, error: unknown) =>
        !isNotFound(error) && failures < 1,
    })),
  });

  const isLoading = wishlist.isLoading || results.some((r) => r.isLoading);
  // Products that are no longer sold are left out, without an error
  const isError =
    wishlist.isError || results.some((r) => r.isError && !isNotFound(r.error));
  const products = results
    .map((r) => r.data ?? null)
    .filter(Boolean) as ProductResponseDto[];

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb strip */}
      <div className="flex h-18 items-center bg-[#f2f4f5]">
        <Container>
          <PageBreadcrumb
            items={[
              { label: tCommon("home"), href: "/" },
              { label: t("title") },
            ]}
          />
        </Container>
      </div>

      {/* Main content */}
      <Container className="py-10 pb-24">
        {isLoading ? (
          <div className="flex h-80 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#fa8232] border-t-transparent" />
          </div>
        ) : isError && products.length === 0 ? (
          <p className="py-20 text-center text-[14px] text-[#77878f]">
            {tCommon("genericError")}
          </p>
        ) : products.length === 0 ? (
          <div className="flex h-80 flex-col items-center justify-center gap-5 text-center">
            <svg
              width="56"
              height="56"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#adb7bc"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <div>
              <h2 className="mb-2 text-[20px] font-semibold text-[#191c1f]">
                {t("emptyTitle")}
              </h2>
              <p className="mb-5 text-[14px] text-[#77878f]">
                {t("emptyText")}
              </p>
              <Link
                href="/search"
                className="inline-flex h-11 items-center gap-2 rounded-xs bg-[#fa8232] px-6 text-[14px] font-bold tracking-wide text-white uppercase no-underline transition-opacity hover:opacity-90"
              >
                {t("browse")}
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[4px] border border-[#e4e7e9]">
            {/* Heading */}
            <div className="border-b border-[#e4e7e9] px-6 py-5">
              <h1 className="text-[18px] leading-6 font-medium text-[#191c1f]">
                {t("title")}
              </h1>
            </div>

            {/* Column headers */}
            <div className="flex min-w-225 items-center gap-6 border-b border-[#e4e7e9] bg-[#f2f4f5] px-6 py-2.5">
              <p className="flex-1 text-[12px] font-medium tracking-wide text-gray-700 uppercase">
                {t("colProducts")}
              </p>
              <p className="w-48 flex-none text-[12px] font-medium tracking-wide text-gray-700 uppercase">
                {t("colPrice")}
              </p>
              <p className="w-44 flex-none text-[12px] font-medium tracking-wide text-gray-700 uppercase">
                {t("colStock")}
              </p>
              <p
                className="flex-none text-[12px] font-medium tracking-wide text-gray-700 uppercase"
                style={{ width: "calc(148px + 24px + 24px)" }}
              >
                {t("colActions")}
              </p>
            </div>

            {/* Rows */}
            <div className="min-w-225 px-6">
              {products.map((product) => (
                <WishlistRow
                  key={product.id}
                  product={product}
                  onRemove={() => wishlist.toggle(product.id)}
                />
              ))}
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
