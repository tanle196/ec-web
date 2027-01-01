"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CircleCheckIcon, Loader2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AddressResponseDto } from "@/api/main";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { Container } from "@/components/commons/container";
import {
  AddressPicker,
  NEW_ADDRESS_FORM_ID,
} from "@/components/checkout/address-picker";
import { CouponForm } from "@/components/checkout/coupon-form";
import { CheckoutSection } from "@/components/checkout/checkout-section";
import {
  OrderLines,
  TotalRow,
  type OrderLine,
} from "@/components/checkout/order-lines";
import { OrderReceipt } from "@/components/checkout/order-receipt";
import { PaymentPicker } from "@/components/checkout/payment-picker";
import { useFormatPrice } from "@/hooks/use-formatters";
import { useGuestCart } from "@/hooks/use-guest-cart";
import { Link } from "@/i18n/navigation";
import { getErrorMessage } from "@/lib/api/error-message";
import { mapCartItem } from "@/lib/api/mappers";
import { PAYMENT_METHODS, getPaymentRedirectUrl } from "@/lib/payment-status";
import { useAddresses } from "@/queries/addresses";
import { useGetProfile } from "@/queries/auth";
import { useCart } from "@/queries/cart";
import { useCoupon } from "@/queries/discounts";
import { useCheckout } from "@/queries/orders";
import { useCreatePayment } from "@/queries/payments";
import { useShippingQuote } from "@/queries/shipping";
import { useCartSelectionStore } from "@/stores/cart-selection-store";

const NOTE_MAX = 500;

type T = ReturnType<typeof useTranslations<"checkout">>;

function makeCheckoutSchema(t: T) {
  return z.object({
    payment: z.enum(PAYMENT_METHODS),
    note: z
      .string()
      .trim()
      .max(NOTE_MAX, t("errors.note", { max: NOTE_MAX })),
  });
}

type CheckoutFormValues = z.infer<ReturnType<typeof makeCheckoutSchema>>;

const primaryButtonClass =
  "flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[3px] bg-primary-500 px-6 text-[14px] font-bold tracking-[0.012em] text-white uppercase no-underline transition-colors hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-60";

const noopSubscribe = () => () => {};

/** False on the server and while hydrating (cookies/localStorage unknown). */
function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export default function CheckoutPage() {
  const t = useTranslations("checkout");
  const tCart = useTranslations("cart");
  const tCommon = useTranslations("common");
  const isClient = useIsClient();
  const profile = useGetProfile();

  let content: ReactNode;
  if (!isClient || profile.isLoading) content = <Loading />;
  else if (!profile.data) content = <GuestCheckout />;
  else content = <Checkout />;

  return (
    <div className="min-h-screen bg-white">
      <div className="flex h-18 items-center bg-gray-50">
        <Container>
          <PageBreadcrumb
            items={[
              { label: tCommon("home"), href: "/" },
              { label: tCart("title"), href: "/cart" },
              { label: t("title") },
            ]}
          />
        </Container>
      </div>
      <Container className="py-8 pb-24 lg:py-10">{content}</Container>
    </div>
  );
}

function Loading({ label }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex h-80 flex-col items-center justify-center gap-4 text-[14px] text-gray-600"
    >
      <Loader2Icon className="size-8 animate-spin text-primary-500" />
      {label}
    </div>
  );
}

function EmptyCart() {
  const tCart = useTranslations("cart");
  return (
    <div className="flex h-80 flex-col items-center justify-center gap-3 text-center">
      <h1 className="text-[20px] font-semibold text-gray-900">
        {tCart("emptyTitle")}
      </h1>
      <p className="mb-2 text-[14px] text-gray-500">{tCart("emptyText")}</p>
      <Link href="/search" className={primaryButtonClass}>
        {tCart("browseProducts")}
      </Link>
    </div>
  );
}

function NothingSelected() {
  const t = useTranslations("checkout");
  return (
    <div className="flex h-80 flex-col items-center justify-center gap-3 text-center">
      <h1 className="text-[20px] font-semibold text-gray-900">
        {t("nothingSelectedTitle")}
      </h1>
      <p className="mb-2 text-[14px] text-gray-500">
        {t("nothingSelectedText")}
      </p>
      <Link href="/cart" className={primaryButtonClass}>
        {t("backToCart")}
      </Link>
    </div>
  );
}

/** Two columns on wide screens; the summary goes below on narrow ones. */
function CheckoutLayout({
  children,
  aside,
}: {
  children: ReactNode;
  aside: ReactNode;
}) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_424px]">
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
      <aside className="min-w-0 lg:sticky lg:top-6">{aside}</aside>
    </div>
  );
}

function OrderSummary({
  lines,
  subtotal,
  discount = 0,
  shipping,
  total,
  children,
}: {
  lines: OrderLine[];
  subtotal: number;
  discount?: number;
  shipping: ReactNode;
  total: number;
  children?: ReactNode;
}) {
  const t = useTranslations("checkout");
  const tCart = useTranslations("cart");
  const formatPrice = useFormatPrice();
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  return (
    <CheckoutSection
      title={`${t("orderSummary")} (${t("itemCount", { count })})`}
      action={
        <Link
          href="/cart"
          className="flex-none text-[14px] font-semibold text-primary-500 no-underline hover:text-primary-600"
        >
          {t("editCart")}
        </Link>
      }
    >
      <div className="lg:max-h-80 lg:overflow-y-auto">
        <OrderLines lines={lines} />
      </div>
      <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-5">
        <TotalRow label={tCart("subtotal")}>{formatPrice(subtotal)}</TotalRow>
        {discount > 0 && (
          <TotalRow label={tCart("discount")}>
            -{formatPrice(discount)}
          </TotalRow>
        )}
        <TotalRow label={tCart("shipping")}>{shipping}</TotalRow>
      </div>
      <div className="mt-5 flex flex-col gap-4 border-t border-gray-100 pt-5">
        <TotalRow label={tCart("total")} strong>
          {formatPrice(total)}
        </TotalRow>
        {children}
      </div>
    </CheckoutSection>
  );
}

/** Orders need an account; the guest cart is merged into it on login. */
function GuestCheckout() {
  const t = useTranslations("checkout");
  const guestCart = useGuestCart();
  const unselected = useCartSelectionStore((s) => s.unselected);
  const items = guestCart.items.filter(
    (i) => !unselected.includes(i.variantId),
  );
  if (guestCart.items.length === 0) return <EmptyCart />;
  if (items.length === 0) return <NothingSelected />;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return (
    <CheckoutLayout
      aside={
        <OrderSummary
          lines={items.map((i) => ({
            id: i.variantId,
            name: i.name,
            detail: i.variantName,
            img: i.image,
            price: i.price,
            qty: i.quantity,
          }))}
          subtotal={subtotal}
          shipping={t("shippingNeedsAddress")}
          total={subtotal}
        />
      }
    >
      <CheckoutSection title={t("loginTitle")}>
        <p className="mb-5 text-[14px] text-gray-600">{t("loginText")}</p>
        <Link
          href={{ pathname: "/login", query: { from: "/checkout" } }}
          className={`${primaryButtonClass} sm:w-fit`}
        >
          {t("login")}
        </Link>
      </CheckoutSection>
    </CheckoutLayout>
  );
}

function Checkout() {
  const t = useTranslations("checkout");
  const tCart = useTranslations("cart");
  const tCommon = useTranslations("common");
  const formatPrice = useFormatPrice();

  const cart = useCart();
  const addresses = useAddresses();
  const checkout = useCheckout();
  const createPayment = useCreatePayment();

  const [pickedAddressId, setPickedAddressId] = useState<string | null>(null);
  const [addressMissing, setAddressMissing] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  // Address and method the order was placed with, for the receipt
  const [placedWith, setPlacedWith] = useState<{
    address: AddressResponseDto;
    payment: CheckoutFormValues["payment"];
  } | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(makeCheckoutSchema(t)),
    defaultValues: { payment: "cod", note: "" },
    mode: "onChange",
  });
  const note = useWatch({ control, name: "note" });

  const address =
    addresses.data?.find((a) => a.id === pickedAddressId) ??
    addresses.data?.find((a) => a.isDefault) ??
    addresses.data?.[0];
  const unselected = useCartSelectionStore((s) => s.unselected);
  const items = (cart.data?.items ?? []).filter(
    (i) => !unselected.includes(i.variant_id),
  );
  const coupon = useCoupon(items);
  const discountAmount = coupon.discount?.discountAmount ?? 0;
  // Only a code the API accepted; an invalid one would fail these calls
  const discountCode = coupon.discount?.code;
  const quote = useShippingQuote(address, items, {
    discountCode,
    enabled: !coupon.isLoading && !checkout.isPending && !checkout.isSuccess,
  });

  const order = checkout.data;
  if (order) {
    if (createPayment.isPending || createPayment.isIdle || redirecting) {
      return (
        <Loading label={redirecting ? t("redirecting") : t("processing")} />
      );
    }
    return (
      <div className="flex flex-col items-center gap-8 text-center">
        <div className="flex flex-col items-center gap-3">
          <CircleCheckIcon
            strokeWidth={1.5}
            className="size-16 text-success-500"
          />
          <h1 className="text-[24px] leading-8 font-semibold text-gray-900">
            {t("successTitle")}
          </h1>
          <p className="max-w-106 text-[14px] leading-5 text-gray-600">
            {t("successText")}
          </p>
          {createPayment.isError && (
            <p
              role="alert"
              className="max-w-106 text-[13px] leading-5 text-danger-500"
            >
              {t("paymentWarning", {
                error:
                  getErrorMessage(createPayment.error) ??
                  tCommon("genericError"),
              })}
            </p>
          )}
        </div>
        <OrderReceipt
          order={order}
          address={placedWith?.address}
          paymentMethod={placedWith?.payment}
        />
        <div className="flex w-full flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="flex h-12 items-center justify-center rounded-[3px] border-2 border-primary-100 px-6 text-[14px] font-bold text-primary-500 uppercase no-underline transition-colors hover:bg-primary-50"
          >
            {t("continueShopping")}
          </Link>
          <Link
            href={`/account/orders/${order.id}`}
            className={primaryButtonClass}
          >
            {t("viewOrder")}
          </Link>
        </div>
      </div>
    );
  }

  if (cart.isPending) return <Loading />;
  if (!cart.data) {
    return (
      <div
        role="alert"
        className="flex h-80 flex-col items-center justify-center gap-4 text-[14px] text-gray-600"
      >
        {t("cartError")}
        <button
          type="button"
          onClick={() => cart.refetch()}
          className={primaryButtonClass}
        >
          {t("retry")}
        </button>
      </div>
    );
  }
  if (cart.data.items.length === 0) return <EmptyCart />;
  if (items.length === 0) return <NothingSelected />;
  const isWholeCart = items.length === cart.data.items.length;

  const lines: OrderLine[] = items.map((item) => {
    const { lineId, name, variant, img, price, qty } = mapCartItem(item);
    const { sku, stock } = item.variant;
    return {
      id: lineId,
      name,
      img,
      price,
      qty,
      detail: `${variant} · ${t("sku", { sku })}`,
      warning:
        stock >= qty
          ? undefined
          : stock > 0
            ? t("onlyLeft", { stock })
            : t("outOfStock"),
    };
  });
  const hasStockProblem = lines.some((line) => line.warning);
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);

  function shippingText() {
    if (!address) return t("shippingNeedsAddress");
    if (quote.isError) return "—";
    if (!quote.data) return t("calculating");
    return quote.data.fee === 0 ? tCart("free") : formatPrice(quote.data.fee);
  }

  const placeOrder = handleSubmit((values) => {
    if (!address) {
      setAddressMissing(true);
      // Shows what is missing in the inline form, or saves it when complete;
      // the customer then sees the shipping fee before ordering.
      const form = document.getElementById(NEW_ADDRESS_FORM_ID);
      if (form instanceof HTMLFormElement) form.requestSubmit();
      return;
    }
    setPlacedWith({ address, payment: values.payment });
    checkout.mutate(
      {
        items,
        isWholeCart,
        address_id: address.id,
        discountCode,
        notes: values.note || undefined,
      },
      {
        // The code may have run out or expired since it was checked
        onError: () => {
          if (discountCode) void coupon.refetch();
        },
        onSuccess: (placed) => {
          coupon.setCode(null);
          createPayment.mutate(
            { order_id: placed.id, method: values.payment },
            {
              onSuccess: (payment) => {
                const url = getPaymentRedirectUrl(payment);
                if (!url) return;
                setRedirecting(true);
                window.location.href = url;
              },
            },
          );
        },
      },
    );
  });

  return (
    <CheckoutLayout
      aside={
        <OrderSummary
          lines={lines}
          subtotal={subtotal}
          discount={discountAmount}
          shipping={shippingText()}
          total={subtotal - discountAmount + (quote.data?.fee ?? 0)}
        >
          <CouponForm coupon={coupon} />
          {quote.isError && (
            <p role="alert" className="text-[13px] text-danger-500">
              {getErrorMessage(quote.error) ?? t("shippingError")}{" "}
              <button
                type="button"
                onClick={() => quote.refetch()}
                className="cursor-pointer font-semibold underline"
              >
                {t("retry")}
              </button>
            </p>
          )}
          {hasStockProblem && (
            <p role="alert" className="text-[13px] text-danger-500">
              {t("errors.stock")}
            </p>
          )}
          {checkout.isError && (
            <p role="alert" className="text-[13px] text-danger-500">
              {getErrorMessage(checkout.error) ?? tCommon("genericError")}
            </p>
          )}
          <button
            type="button"
            onClick={placeOrder}
            disabled={
              checkout.isPending ||
              hasStockProblem ||
              !addresses.data ||
              coupon.isLoading ||
              // Never order before the customer has seen the final total
              (!!address && !quote.data)
            }
            className={`${primaryButtonClass} h-14 w-full text-[16px]`}
          >
            {checkout.isPending && (
              <Loader2Icon className="size-4 animate-spin" />
            )}
            {checkout.isPending ? t("processing") : t("placeOrder")}
          </button>
        </OrderSummary>
      }
    >
      <AddressPicker
        selectedId={address?.id}
        onSelect={setPickedAddressId}
        error={addressMissing && !address ? t("errors.address") : null}
      />
      <PaymentPicker field={register("payment")} />
      <CheckoutSection title={t("orderNotes")}>
        <textarea
          aria-label={t("orderNotes")}
          aria-invalid={!!errors.note}
          aria-describedby="checkout-note-hint"
          placeholder={t("notesPlaceholder")}
          className="block h-28 w-full resize-y rounded-[4px] border border-gray-200 px-3 py-2.5 text-[14px] leading-5 text-gray-900 transition-colors placeholder:text-gray-400 focus:border-primary-500 focus:outline-none aria-invalid:border-danger-500"
          {...register("note")}
        />
        <div
          id="checkout-note-hint"
          className="mt-1 flex justify-between gap-4 text-[12px] text-gray-500"
        >
          <span className="text-danger-500">{errors.note?.message}</span>
          <span>
            {note.length}/{NOTE_MAX}
          </span>
        </div>
      </CheckoutSection>
    </CheckoutLayout>
  );
}
