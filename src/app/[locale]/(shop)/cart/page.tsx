"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { ProductImage } from "@/components/commons/product-image";
import { useCart, useUpdateCartItem, useRemoveCartItem } from "@/queries/cart";
import { mapCartItem, type CartLine } from "@/lib/api/mappers";
import { getErrorMessage } from "@/lib/api/error-message";
import { useAuth } from "@/hooks/use-auth";
import { useGuestCart } from "@/hooks/use-guest-cart";
import { Container } from "@/components/commons/container";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { useTranslations } from "next-intl";
import { useFormatters } from "@/hooks/use-formatters";
import { cn } from "@/lib/utils";

/** Cart amounts are in cents. */
function useFormatUSD() {
  const { usd } = useFormatters();
  return (cents: number) => usd(cents / 100);
}

/** Shared by the header and the rows so their columns always line up. */
const CART_GRID =
  "md:grid md:grid-cols-[minmax(0,1fr)_96px_148px_120px] md:items-center md:gap-x-6";

function QtyStepper({
  value,
  max,
  onChange,
}: {
  value: number;
  /** Stock left; undefined when unknown. */
  max?: number;
  onChange: (v: number) => void;
}) {
  const t = useTranslations("cart");
  const limit = max ?? Infinity;
  return (
    <div className="flex w-37 items-center justify-between rounded-[3px] border border-[#e4e7e9] bg-white px-5 py-3">
      <button
        type="button"
        // Drops straight to the stock limit when stock fell below the quantity
        onClick={() => onChange(Math.max(1, Math.min(value - 1, limit)))}
        disabled={value <= 1}
        className="flex h-4 w-4 cursor-pointer items-center justify-center border-0 bg-transparent text-gray-700 transition-colors hover:text-[#191c1f] disabled:cursor-not-allowed disabled:opacity-40"
        aria-label={t("decrease")}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
      <span className="text-[16px] leading-6 font-normal text-gray-700 tabular-nums">
        {String(value).padStart(2, "0")}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= limit}
        className="flex h-4 w-4 cursor-pointer items-center justify-center border-0 bg-transparent text-gray-700 transition-colors hover:text-[#191c1f] disabled:cursor-not-allowed disabled:opacity-40"
        aria-label={t("increase")}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
    </div>
  );
}

function CartRow({
  item,
  onUpdateQty,
  onRemove,
}: {
  item: CartLine;
  onUpdateQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}) {
  const t = useTranslations("cart");
  const formatUSD = useFormatUSD();
  const subtotal = item.price * item.qty;
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-y-4",
        CART_GRID,
      )}
    >
      {/* Remove + image + name */}
      <div className="flex w-full min-w-0 items-center gap-3">
        <button
          onClick={() => onRemove(item.lineId)}
          className="flex h-6 w-6 flex-none cursor-pointer items-center justify-center border-0 bg-transparent text-[#adb7bc] transition-colors hover:text-[#ee5858]"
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
        <div className="h-18 w-18 flex-none overflow-hidden rounded-xs bg-[#f2f4f5]">
          <ProductImage
            src={item.img}
            alt={item.name}
            width={72}
            height={72}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 text-[14px] leading-5">
          <p className="line-clamp-3 wrap-break-word text-[#191c1f]">
            {item.name}
          </p>
          <p className="mt-1 text-gray-700 md:hidden">
            {formatUSD(item.price)}
          </p>
        </div>
      </div>

      {/* Price */}
      <div className="hidden md:block">
        <span className="text-[14px] leading-5 text-gray-700">
          {formatUSD(item.price)}
        </span>
      </div>

      {/* Quantity */}
      <div>
        <QtyStepper
          value={item.qty}
          max={item.stock}
          onChange={(v) => onUpdateQty(item.lineId, v)}
        />
      </div>

      {/* Sub-total */}
      <div>
        <span className="text-[14px] font-medium text-[#191c1f]">
          {formatUSD(subtotal)}
        </span>
      </div>
    </div>
  );
}

export default function CartPage() {
  const [coupon, setCoupon] = useState("");
  const t = useTranslations("cart");
  const tCommon = useTranslations("common");
  const formatUSD = useFormatUSD();

  const { isLoggedIn } = useAuth();
  const { data: cart, isLoading: isCartLoading } = useCart({
    enabled: isLoggedIn,
  });
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const guestCart = useGuestCart();

  const isLoading = isLoggedIn && isCartLoading;

  const items: CartLine[] = isLoggedIn
    ? (cart?.items ?? []).map(mapCartItem)
    : guestCart.items.map((i) => ({
        lineId: i.variantId,
        img: i.image,
        name: i.name,
        seller: "Marlo",
        variant: i.variantName,
        price: i.price,
        qty: i.quantity,
        stock: i.stock,
      }));

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 0 && subtotal < 5000 ? 999 : 0;
  const discount = 0;
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + shipping - discount + tax;

  function handleUpdateQty(itemId: string, quantity: number) {
    if (isLoggedIn) {
      updateItem.mutate({ itemId, body: { quantity } });
    } else {
      guestCart.updateQuantity(itemId, quantity);
    }
  }

  function handleRemove(itemId: string) {
    if (isLoggedIn) {
      removeItem.mutate(itemId);
    } else {
      guestCart.removeItem(itemId);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#fa8232] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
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
        {items.length === 0 ? (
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
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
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
                {t("browseProducts")}
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
            {/* Left: Cart table */}
            <div className="min-w-0 flex-1 rounded-[4px] border border-[#e4e7e9]">
              {/* Heading */}
              <div className="border-b border-[#e4e7e9] px-6 py-5">
                <h1 className="text-[18px] leading-6 font-medium text-[#191c1f]">
                  {t("title")}
                </h1>
              </div>

              {/* Column headers */}
              <div
                className={cn(
                  "hidden border-b border-[#e4e7e9] bg-[#f2f4f5] px-6 py-2.5",
                  CART_GRID,
                )}
              >
                <p className="text-[12px] font-medium tracking-wide text-gray-700 uppercase">
                  {t("colProducts")}
                </p>
                <p className="text-[12px] font-medium tracking-wide text-gray-700 uppercase">
                  {t("colPrice")}
                </p>
                <p className="text-[12px] font-medium tracking-wide text-gray-700 uppercase">
                  {t("colQuantity")}
                </p>
                <p className="text-[12px] font-medium tracking-wide text-gray-700 uppercase">
                  {t("colSubtotal")}
                </p>
              </div>

              {updateItem.isError && (
                <p
                  role="alert"
                  className="px-4 pt-4 text-[14px] text-[#ee5858] sm:px-6"
                >
                  {getErrorMessage(updateItem.error) ?? t("updateError")}
                </p>
              )}

              {/* Rows */}
              <div className="flex flex-col gap-6 px-4 py-6 sm:px-6 md:gap-4">
                {items.map((item) => (
                  <CartRow
                    key={item.lineId}
                    item={item}
                    onUpdateQty={handleUpdateQty}
                    onRemove={handleRemove}
                  />
                ))}
              </div>

              <div className="border-t border-[#e4e7e9]" />

              {/* Footer buttons */}
              <div className="flex flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <Link
                  href="/search"
                  className="flex h-12 items-center justify-center gap-2 rounded-xs border-2 border-[#2da5f3] px-6 text-[14px] font-bold tracking-wide text-[#2da5f3] uppercase no-underline transition-colors hover:bg-[#2da5f3] hover:text-white"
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
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                  {t("returnToShop")}
                </Link>
                <button className="h-12 cursor-pointer rounded-xs border-2 border-[#2da5f3] bg-transparent px-6 text-[14px] font-bold tracking-wide text-[#2da5f3] uppercase transition-colors hover:bg-[#2da5f3] hover:text-white">
                  {t("updateCart")}
                </button>
              </div>
            </div>

            {/* Right: Card Totals + Coupon */}
            <div className="flex w-full flex-none flex-col gap-4 xl:w-106">
              {/* Card Totals */}
              <div className="overflow-hidden rounded-[4px] border border-[#e4e7e9]">
                <div className="border-b border-[#e4e7e9] px-6 py-5">
                  <h2 className="text-[18px] leading-6 font-medium text-[#191c1f]">
                    {t("cartTotals")}
                  </h2>
                </div>
                <div className="flex flex-col gap-4 px-6 py-6">
                  <div className="flex flex-col gap-3 text-[14px] leading-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[#5f6c72]">{t("subtotal")}</span>
                      <span className="font-medium text-[#191c1f]">
                        {formatUSD(subtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#5f6c72]">{t("shipping")}</span>
                      <span className="font-medium text-[#191c1f]">
                        {shipping === 0 ? t("free") : formatUSD(shipping)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#5f6c72]">{t("discount")}</span>
                      <span className="font-medium text-[#191c1f]">
                        {formatUSD(discount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#5f6c72]">{t("tax")}</span>
                      <span className="font-medium text-[#191c1f]">
                        {formatUSD(tax)}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-[#e4e7e9]" />

                  <div className="flex items-center justify-between text-[16px] leading-6">
                    <span className="text-[#191c1f]">{t("total")}</span>
                    <span className="font-semibold text-[#191c1f]">
                      {formatUSD(total)}
                    </span>
                  </div>

                  <Link
                    href={isLoggedIn ? "/checkout" : "/login"}
                    className="flex h-14 items-center justify-center gap-3 rounded-[3px] bg-[#fa8232] text-[16px] font-bold tracking-wide text-white uppercase no-underline transition-opacity hover:opacity-90"
                  >
                    {t("checkout")}
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </Link>
                </div>
              </div>

              {/* Coupon Code */}
              <div className="overflow-hidden rounded-[4px] border border-[#e4e7e9]">
                <div className="border-b border-[#e4e7e9] px-6 py-5">
                  <h2 className="text-[18px] leading-6 font-medium text-[#191c1f]">
                    {t("couponTitle")}
                  </h2>
                </div>
                <div className="flex flex-col gap-4 px-6 py-6">
                  <input
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder={t("couponPlaceholder")}
                    className="h-11 w-full rounded-xs border border-[#e4e7e9] px-4 text-[14px] text-[#191c1f] transition-colors outline-none placeholder:text-[#77878f] focus:border-[#2da5f3]"
                  />
                  <button className="h-12 cursor-pointer rounded-xs border-0 bg-[#2da5f3] text-[14px] font-bold tracking-wide text-white uppercase transition-opacity hover:opacity-90">
                    {t("applyCoupon")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
