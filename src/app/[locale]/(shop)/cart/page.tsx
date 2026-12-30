"use client";

import { useState, type MouseEvent } from "react";
import { Link } from "@/i18n/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { ProductImage } from "@/components/commons/product-image";
import { useCart, useUpdateCartItem, useRemoveCartItem } from "@/queries/cart";
import { mapCartItem, type CartLine } from "@/lib/api/mappers";
import { getErrorMessage } from "@/lib/api/error-message";
import { useAuth } from "@/hooks/use-auth";
import { useGuestCart } from "@/hooks/use-guest-cart";
import { Container } from "@/components/commons/container";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { useTranslations } from "next-intl";
import { CouponForm } from "@/components/checkout/coupon-form";
import { useCoupon } from "@/queries/discounts";
import { TotalRow } from "@/components/checkout/order-lines";
import { useFormatPrice } from "@/hooks/use-formatters";
import { cn } from "@/lib/utils";
import { useCartSelectionStore } from "@/stores/cart-selection-store";

/** Shared by the header and the rows so their columns always line up. */
const CART_GRID =
  "md:grid md:grid-cols-[minmax(0,1fr)_96px_148px_120px] md:items-center md:gap-x-6";

const CHECKBOX = "size-5 cursor-pointer border-gray-300";

function QtyStepper({
  name,
  value,
  max,
  onChange,
}: {
  /** Product name, for screen readers. */
  name: string;
  value: number;
  /** Stock left; undefined when unknown. */
  max?: number;
  onChange: (v: number) => void;
}) {
  const t = useTranslations("cart");
  const limit = max ?? Infinity;
  // What is being typed; null when the field just shows `value`
  const [draft, setDraft] = useState<string | null>(null);

  // The typed number, within stock. Empty or 0 keeps the old one.
  const typed = Number(draft);
  const current = typed ? Math.max(1, Math.min(typed, limit)) : value;

  function commitDraft() {
    setDraft(null);
    if (current !== value) onChange(current);
  }

  /** The buttons count from the typed number, if there is one. */
  function step(next: number) {
    setDraft(null);
    onChange(next);
  }

  // Otherwise the press would blur the field and apply the typed number first
  const keepFocus = (e: MouseEvent) => e.preventDefault();

  return (
    <div className="flex w-37 items-center justify-between rounded-[3px] border border-[#e4e7e9] bg-white px-5 py-3 focus-within:border-primary-500">
      <button
        type="button"
        // Drops straight to the stock limit when stock fell below the quantity
        onMouseDown={keepFocus}
        onClick={() => step(Math.max(1, Math.min(current - 1, limit)))}
        disabled={current <= 1}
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
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={5}
        aria-label={t("quantityOf", { name })}
        value={draft ?? value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
        onBlur={commitDraft}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setDraft(null);
        }}
        className="w-14 min-w-0 border-0 bg-transparent text-center text-[16px] leading-6 text-gray-700 tabular-nums outline-none"
      />
      <button
        type="button"
        onMouseDown={keepFocus}
        onClick={() => step(current + 1)}
        disabled={current >= limit}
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
  selected,
  onSelect,
  onUpdateQty,
  onRemove,
}: {
  item: CartLine;
  selected: boolean;
  onSelect: (selected: boolean) => void;
  onUpdateQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}) {
  const t = useTranslations("cart");
  const formatPrice = useFormatPrice();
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
        <Checkbox
          checked={selected}
          onCheckedChange={(checked) => onSelect(checked === true)}
          aria-label={t("selectItem", { name: item.name })}
          className={CHECKBOX}
        />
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
            {formatPrice(item.price)}
          </p>
        </div>
      </div>

      {/* Price */}
      <div className="hidden md:block">
        <span className="text-[14px] leading-5 text-gray-700">
          {formatPrice(item.price)}
        </span>
      </div>

      {/* Quantity */}
      <div>
        <QtyStepper
          name={item.name}
          value={item.qty}
          max={item.stock}
          onChange={(v) => onUpdateQty(item.lineId, v)}
        />
        {item.stock !== undefined && item.qty >= item.stock && (
          <p className="mt-1 text-[12px] text-danger-500">
            {item.stock > 0
              ? t("onlyLeft", { stock: item.stock })
              : t("outOfStock")}
          </p>
        )}
      </div>

      {/* Sub-total */}
      <div>
        <span className="text-[14px] font-medium text-[#191c1f]">
          {formatPrice(subtotal)}
        </span>
      </div>
    </div>
  );
}

export default function CartPage() {
  const t = useTranslations("cart");
  const tCommon = useTranslations("common");
  const formatPrice = useFormatPrice();

  const { isLoggedIn } = useAuth();
  const { data: cart, isLoading: isCartLoading } = useCart({
    enabled: isLoggedIn,
  });
  const unselected = useCartSelectionStore((s) => s.unselected);
  const setSelected = useCartSelectionStore((s) => s.setSelected);
  const isSelected = (variantId: string) => !unselected.includes(variantId);
  // Codes are checked per customer, so guests enter theirs after login
  const coupon = useCoupon(
    isLoggedIn
      ? (cart?.items ?? []).filter((i) => isSelected(i.variant_id))
      : [],
  );
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const guestCart = useGuestCart();

  const isLoading = isLoggedIn && isCartLoading;

  const items: CartLine[] = isLoggedIn
    ? (cart?.items ?? []).map(mapCartItem)
    : guestCart.items.map((i) => ({
        lineId: i.variantId,
        variantId: i.variantId,
        img: i.image,
        name: i.name,
        seller: "Marlo",
        variant: i.variantName,
        price: i.price,
        qty: i.quantity,
        stock: i.stock,
      }));

  const selectedItems = items.filter((i) => isSelected(i.variantId));
  const nothingSelected = selectedItems.length === 0;
  const discountAmount = nothingSelected
    ? 0
    : (coupon.discount?.discountAmount ?? 0);
  const subtotal = selectedItems.reduce((s, i) => s + i.price * i.qty, 0);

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
                  "border-b border-[#e4e7e9] bg-[#f2f4f5] px-4 py-2.5 sm:px-6",
                  CART_GRID,
                )}
              >
                <label className="flex w-fit cursor-pointer items-center gap-3 text-[14px] font-medium text-gray-900">
                  <Checkbox
                    checked={
                      selectedItems.length === items.length
                        ? true
                        : nothingSelected
                          ? false
                          : "indeterminate"
                    }
                    // From "some" to "all", like most shops
                    onCheckedChange={(checked) =>
                      setSelected(
                        items.map((i) => i.variantId),
                        checked === true,
                      )
                    }
                    className={cn(CHECKBOX, "bg-white")}
                  />
                  {t("selectAll", { count: items.length })}
                </label>
                <p className="hidden text-[12px] font-medium tracking-wide text-gray-700 uppercase md:block">
                  {t("colPrice")}
                </p>
                <p className="hidden text-[12px] font-medium tracking-wide text-gray-700 uppercase md:block">
                  {t("colQuantity")}
                </p>
                <p className="hidden text-[12px] font-medium tracking-wide text-gray-700 uppercase md:block">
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
                    selected={isSelected(item.variantId)}
                    onSelect={(selected) =>
                      setSelected([item.variantId], selected)
                    }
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
                  <TotalRow label={t("selected")}>
                    {t("selectedCount", {
                      count: selectedItems.length,
                      total: items.length,
                    })}
                  </TotalRow>
                  <TotalRow label={t("subtotal")}>
                    {formatPrice(subtotal)}
                  </TotalRow>
                  <TotalRow label={t("shipping")}>
                    {coupon.discount?.freeShipping
                      ? t("free")
                      : t("shippingAtCheckout")}
                  </TotalRow>
                  {discountAmount > 0 && (
                    <TotalRow label={t("discount")}>
                      -{formatPrice(discountAmount)}
                    </TotalRow>
                  )}
                  <div className="border-t border-[#e4e7e9]" />
                  <TotalRow label={t("total")} strong>
                    {formatPrice(subtotal - discountAmount)}
                  </TotalRow>

                  {nothingSelected ? (
                    <p
                      role="status"
                      className="flex min-h-14 items-center justify-center rounded-[3px] bg-gray-100 px-4 text-center text-[14px] font-medium text-gray-600"
                    >
                      {t("selectToCheckout")}
                    </p>
                  ) : (
                    <Link
                      href={
                        isLoggedIn
                          ? "/checkout"
                          : { pathname: "/login", query: { from: "/checkout" } }
                      }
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
                  )}
                </div>
              </div>

              {/* Coupon Code */}
              <div className="overflow-hidden rounded-[4px] border border-[#e4e7e9]">
                <div className="border-b border-[#e4e7e9] px-6 py-5">
                  <h2 className="text-[18px] leading-6 font-medium text-[#191c1f]">
                    {t("couponTitle")}
                  </h2>
                </div>
                <div className="px-6 py-6">
                  {isLoggedIn ? (
                    <CouponForm coupon={coupon} />
                  ) : (
                    <p className="text-[14px] leading-5 text-gray-600">
                      {t("couponLogin")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
