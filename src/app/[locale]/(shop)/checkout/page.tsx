"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "@/i18n/navigation";
import { ProductImage } from "@/components/commons/product-image";
import { useCart } from "@/queries/cart";
import { useCreateOrder } from "@/queries/orders";
import { useCreatePayment } from "@/queries/payments";
import { useAddresses } from "@/queries/addresses";
import { AddressFormDialog } from "@/components/account/address-form-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  getPaymentRedirectUrl,
  usePaymentLabels,
  type PaymentMethod,
} from "@/lib/payment-status";
import { useTranslations } from "next-intl";
import { useFormatters } from "@/hooks/use-formatters";
import { getErrorMessage } from "@/lib/api/error-message";
import type { AddressResponseDto, UserProfileDto } from "@/api/main";
import { mapCartItem } from "@/lib/api/mappers";
import { Container } from "@/components/commons/container";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { useGetProfile } from "@/queries/auth";

type T = ReturnType<typeof useTranslations<"checkout">>;

function makeCheckoutSchema(t: T) {
  return z.object({
    firstName: z.string().min(1, t("errors.firstName")),
    lastName: z.string().min(1, t("errors.lastName")),
    company: z.string(),
    email: z.union([z.literal(""), z.email(t("errors.email"))]),
    phone: z.string().min(1, t("errors.phone")),
    payment: z.enum([
      "cod",
      "vnpay",
      "momo",
      "zalopay",
      "stripe",
      "bank_transfer",
    ]),
    note: z.string(),
  });
}

type CheckoutFormValues = z.infer<ReturnType<typeof makeCheckoutSchema>>;

const defaultValues: CheckoutFormValues = {
  firstName: "",
  lastName: "",
  company: "",
  email: "",
  phone: "",
  payment: "cod",
  note: "",
};

function profileDefaultValues(
  profile: UserProfileDto,
): Pick<CheckoutFormValues, "firstName" | "lastName" | "email"> {
  // `name` is typed as required but the API can return null for users
  // who haven't set a display name yet.
  const trimmedName = (profile.name ?? "").trim();
  const [firstName = "", ...rest] = trimmedName ? trimmedName.split(/\s+/) : [];
  return { firstName, lastName: rest.join(" "), email: profile.email };
}

/** Cart amounts are in cents. */
function useFormatUSD() {
  const { usd } = useFormatters();
  return (cents: number) => usd(cents / 100);
}

const inputCls =
  "w-full h-11 bg-white border border-[#e4e7e9] rounded-[2px] px-[15px] text-[14px] text-[#191c1f] leading-5 outline-none focus:border-[#2da5f3] transition-colors placeholder:text-[#77878f]";

function FieldLabel({
  children,
  optional,
}: {
  children: React.ReactNode;
  optional?: boolean;
}) {
  const t = useTranslations("checkout");
  return (
    <label className="text-[14px] leading-5 text-[#191c1f]">
      {children}
      {optional && <span className="text-[#929fa5]"> {t("optional")}</span>}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[12px] leading-4 text-red-600">{message}</p>;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  icon: React.ReactNode;
}[] = [
  {
    id: "cod",
    icon: (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#191c1f"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="16" />
        <line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    ),
  },
  {
    id: "vnpay",
    icon: (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#1a56db"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <line x1="14" y1="14" x2="21" y2="14" />
        <line x1="14" y1="21" x2="21" y2="21" />
        <line x1="17.5" y1="14" x2="17.5" y2="21" />
      </svg>
    ),
  },
  {
    id: "momo",
    icon: (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#d82d8b"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <path d="M15.5 12h2.5" />
      </svg>
    ),
  },
  {
    id: "zalopay",
    icon: (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#0068ff"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
  {
    id: "stripe",
    icon: (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#635bff"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
        <line x1="6" y1="15" x2="10" y2="15" />
      </svg>
    ),
  },
  {
    id: "bank_transfer",
    icon: (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#5f6c72"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 10l9-6 9 6" />
        <rect x="4" y="10" width="16" height="9" rx="1" />
        <line x1="9" y1="13" x2="9" y2="16" />
        <line x1="15" y1="13" x2="15" y2="16" />
      </svg>
    ),
  },
];

function RadioCircle({ checked }: { checked: boolean }) {
  return (
    <div
      className={`flex h-5 w-5 flex-none items-center justify-center rounded-full border ${
        checked ? "border-[#fa8232] bg-[#fa8232]" : "border-[#c9cfd2] bg-white"
      }`}
    >
      {checked && <div className="h-2 w-2 rounded-full bg-white" />}
    </div>
  );
}

function AddressOption({
  address,
  selected,
  onSelect,
}: {
  address: AddressResponseDto;
  selected: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations("checkout");
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full cursor-pointer items-start gap-3 rounded-[4px] border px-4 py-4 text-left transition-colors ${
        selected
          ? "border-[#fa8232] bg-[#fff8f4]"
          : "border-[#e4e7e9] hover:border-[#c9cfd2]"
      }`}
    >
      <div className="pt-0.5">
        <RadioCircle checked={selected} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-medium text-[#191c1f]">
            {address.fullName}
          </span>
          {address.isDefault && (
            <span className="rounded-[2px] bg-[#ffe7d6] px-2 py-0.5 text-[11px] font-semibold text-[#fa8232]">
              {t("default")}
            </span>
          )}
        </div>
        <p className="text-[13px] leading-5 text-[#5f6c72]">
          {address.addressLine1}
          {address.addressLine2 ? `, ${address.addressLine2}` : ""},{" "}
          {address.city}, {address.province}
          {address.country ? `, ${address.country}` : ""}
        </p>
        <p className="text-[13px] leading-5 text-[#5f6c72]">
          {t("phone", { phone: address.phone })}
        </p>
      </div>
    </button>
  );
}

function AddressSelectDialog({
  addresses,
  addressesPending,
  selectedId,
  onSelect,
}: {
  addresses?: AddressResponseDto[];
  addressesPending: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("checkout");
  const selected = addresses?.find((a) => a.id === selectedId);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {selected ? (
          <button
            type="button"
            className="flex w-full cursor-pointer items-start gap-3 rounded-[4px] border border-[#e4e7e9] px-4 py-4 text-left transition-colors hover:border-[#c9cfd2]"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-medium text-[#191c1f]">
                  {selected.fullName}
                </span>
                {selected.isDefault && (
                  <span className="rounded-[2px] bg-[#ffe7d6] px-2 py-0.5 text-[11px] font-semibold text-[#fa8232]">
                    {t("default")}
                  </span>
                )}
              </div>
              <p className="text-[13px] leading-5 text-[#5f6c72]">
                {selected.addressLine1}
                {selected.addressLine2
                  ? `, ${selected.addressLine2}`
                  : ""}, {selected.city}, {selected.province}
                {selected.country ? `, ${selected.country}` : ""}
              </p>
              <p className="text-[13px] leading-5 text-[#5f6c72]">
                {t("phone", { phone: selected.phone })}
              </p>
            </div>
            <span className="flex-none text-[14px] font-semibold text-[#fa8232]">
              {t("change")}
            </span>
          </button>
        ) : (
          <button
            type="button"
            className="h-11 w-full cursor-pointer rounded-[4px] border border-dashed border-[#c9cfd2] text-[14px] text-[#5f6c72] transition-colors hover:border-[#fa8232] hover:text-[#fa8232]"
          >
            {addressesPending ? t("loadingAddresses") : t("selectAddress")}
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("selectAddressTitle")}</DialogTitle>
        </DialogHeader>
        <div className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto">
          {addressesPending && (
            <p className="text-[14px] text-[#5f6c72]">
              {t("loadingAddresses")}
            </p>
          )}
          {!addressesPending && (addresses?.length ?? 0) === 0 && (
            <p className="text-[14px] text-[#5f6c72]">{t("noAddresses")}</p>
          )}
          {addresses?.map((address) => (
            <AddressOption
              key={address.id}
              address={address}
              selected={address.id === selectedId}
              onSelect={() => {
                onSelect(address.id);
                setOpen(false);
              }}
            />
          ))}
        </div>
        <AddressFormDialog
          trigger={
            <button
              type="button"
              className="flex cursor-pointer items-center gap-2 self-start border-0 bg-transparent p-0 text-[14px] font-semibold text-[#fa8232] transition-opacity hover:opacity-80"
            >
              {t("addAddress")}
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden
              >
                <path
                  d="M4 10h12M12 5l5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          }
        />
      </DialogContent>
    </Dialog>
  );
}

export default function CheckoutPage() {
  const [placed, setPlaced] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [paymentWarning, setPaymentWarning] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const t = useTranslations("checkout");
  const tCart = useTranslations("cart");
  const tCommon = useTranslations("common");
  const paymentLabels = usePaymentLabels();
  const formatUSD = useFormatUSD();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(makeCheckoutSchema(t)),
    defaultValues,
  });

  const payment = useWatch({ control, name: "payment" });

  const { data: profile } = useGetProfile();
  useEffect(() => {
    if (!profile) return;
    reset((current) => ({ ...current, ...profileDefaultValues(profile) }), {
      keepDirtyValues: true,
    });
  }, [profile, reset]);

  const { data: cart, isLoading } = useCart();
  const createOrder = useCreateOrder();
  const createPayment = useCreatePayment();
  const { data: addresses, isPending: addressesPending } = useAddresses();
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const defaultAddressId =
    (addresses?.find((a) => a.isDefault) ?? addresses?.[0])?.id ?? null;
  const effectiveAddressId = selectedAddressId ?? defaultAddressId;

  const items = (cart?.items ?? []).map(mapCartItem);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 0 && subtotal < 500 ? 99 : 0;
  const discount = 0;
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + shipping - discount + tax;

  const onSubmit = handleSubmit((values) => {
    setFormError(null);
    setPaymentWarning(null);

    if (!effectiveAddressId) {
      setFormError(t("errors.address"));
      return;
    }

    createOrder.mutate(
      {
        address_id: effectiveAddressId,
        items: (cart?.items ?? []).map((i) => ({
          variant_id: i.variant_id,
          quantity: i.quantity,
        })),
        notes: values.note || undefined,
      },
      {
        onSuccess: (order) => {
          setPlacedOrderId(order.id);
          createPayment.mutate(
            { order_id: order.id, method: values.payment },
            {
              onSuccess: (paymentRecord) => {
                const redirectUrl = getPaymentRedirectUrl(paymentRecord);
                if (redirectUrl) {
                  setRedirecting(true);
                  window.location.href = redirectUrl;
                  return;
                }
                setPlaced(true);
              },
              onError: (err) => {
                setPaymentWarning(
                  getErrorMessage(err) ?? tCommon("genericError"),
                );
                setPlaced(true);
              },
            },
          );
        },
        onError: (err) =>
          setFormError(getErrorMessage(err) ?? tCommon("genericError")),
      },
    );
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#fa8232] border-t-transparent" />
      </div>
    );
  }

  if (placed) {
    return (
      <div className="min-h-screen bg-white">
        {/* Breadcrumb */}
        <div className="flex h-18 items-center bg-[#f2f4f5]">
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

        {/* Success content */}
        <div className="flex flex-col items-center justify-center gap-8 py-[124px]">
          <div className="flex flex-col items-center justify-center gap-6">
            {/* Duotone check circle */}
            <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
              <circle
                cx="44"
                cy="44"
                r="44"
                fill="#2DB224"
                fillOpacity="0.12"
              />
              <circle
                cx="44"
                cy="44"
                r="33"
                stroke="#2DB224"
                strokeWidth="2"
                fill="none"
              />
              <polyline
                points="29,44 40,55 59,33"
                stroke="#2DB224"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>

            <div className="flex flex-col items-center gap-3 text-center">
              <p className="text-[24px] leading-8 font-semibold text-[#191c1f]">
                {t("successTitle")}
              </p>
              <p className="max-w-[424px] text-[14px] leading-5 text-[#5f6c72]">
                {t("successText")}
              </p>
              {paymentWarning && (
                <p className="max-w-[424px] text-[13px] leading-5 text-red-600">
                  {t("paymentWarning", { error: paymentWarning })}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-12 items-center gap-2 rounded-[2px] border-2 border-[#ffe7d6] px-6 text-[14px] font-bold tracking-[0.012em] text-[#fa8232] uppercase no-underline transition-colors hover:bg-[#fff8f4]"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="3" width="9" height="9" rx="1" />
                <rect x="13" y="3" width="9" height="9" rx="1" />
                <rect x="2" y="14" width="9" height="7" rx="1" />
                <rect x="13" y="14" width="9" height="7" rx="1" />
              </svg>
              {t("goToDashboard")}
            </Link>
            <Link
              href={placedOrderId ? `/account/orders/${placedOrderId}` : "/"}
              className="flex h-12 items-center gap-2 rounded-[2px] bg-[#fa8232] px-6 text-[14px] font-bold tracking-[0.012em] text-white uppercase no-underline transition-opacity hover:opacity-90"
            >
              {t("viewOrder")}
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
              { label: tCart("title"), href: "/cart" },
              { label: t("title") },
            ]}
          />
        </Container>
      </div>

      {/* Main */}
      <form onSubmit={onSubmit}>
        <Container className="flex items-start gap-6 py-18 pb-24">
          {/* ── Left column ─────────────────────────────── */}
          <div className="flex min-w-0 flex-1 flex-col gap-10">
            {/* Billing Information */}
            <section className="flex flex-col gap-6">
              <h2 className="text-[18px] leading-6 font-medium text-[#191c1f]">
                {t("billingInfo")}
              </h2>
              <div className="flex flex-col gap-4">
                {/* Name row */}
                <div className="flex items-start gap-4">
                  <div className="flex w-51.5 flex-col gap-2">
                    <FieldLabel>{t("userName")}</FieldLabel>
                    <input
                      className={inputCls}
                      placeholder={t("firstName")}
                      {...register("firstName")}
                    />
                    <FieldError message={errors.firstName?.message} />
                  </div>
                  <div className="flex w-51.5 flex-col gap-2">
                    <FieldLabel>
                      <span className="invisible">{t("userName")}</span>
                    </FieldLabel>
                    <input
                      className={inputCls}
                      placeholder={t("lastName")}
                      {...register("lastName")}
                    />
                    <FieldError message={errors.lastName?.message} />
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <FieldLabel optional>{t("company")}</FieldLabel>
                    <input className={inputCls} {...register("company")} />
                  </div>
                </div>

                {/* Email / Phone */}
                <div className="flex gap-4">
                  <div className="flex flex-1 flex-col gap-2">
                    <FieldLabel>{t("email")}</FieldLabel>
                    <input
                      className={inputCls}
                      type="email"
                      {...register("email")}
                    />
                    <FieldError message={errors.email?.message} />
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <FieldLabel>{t("phoneNumber")}</FieldLabel>
                    <input
                      className={inputCls}
                      type="tel"
                      {...register("phone")}
                    />
                    <FieldError message={errors.phone?.message} />
                  </div>
                </div>
              </div>
            </section>

            {/* Shipping Address */}
            <section className="flex flex-col gap-6">
              <h2 className="text-[18px] leading-6 font-medium text-[#191c1f]">
                {t("shippingAddress")}
              </h2>
              <AddressSelectDialog
                addresses={addresses}
                addressesPending={addressesPending}
                selectedId={effectiveAddressId}
                onSelect={setSelectedAddressId}
              />
            </section>

            {/* Payment Option */}
            <div className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white pb-8">
              <div className="border-b border-[#e4e7e9] px-6 py-5">
                <h2 className="text-[18px] leading-6 font-medium text-[#191c1f]">
                  {t("paymentOption")}
                </h2>
              </div>

              {/* Payment method pills */}
              <div className="flex items-stretch gap-0 border-b border-[#e4e7e9] px-6 py-6">
                {PAYMENT_OPTIONS.map((opt, i) => (
                  <div key={opt.id} className="flex items-center">
                    {i > 0 && (
                      <div className="mx-0 w-px self-stretch bg-[#e4e7e9]" />
                    )}
                    <button
                      type="button"
                      onClick={() => setValue("payment", opt.id)}
                      className="flex cursor-pointer flex-col items-center gap-4 border-0 bg-transparent px-8 py-0"
                    >
                      {opt.icon}
                      <span className="w-25 text-center text-[14px] leading-5 font-medium text-[#191c1f]">
                        {paymentLabels.optionLabel(opt.id)}
                      </span>
                      <RadioCircle checked={payment === opt.id} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Selected method description */}
              <div className="px-6 pt-6">
                <p className="text-[13px] leading-5 text-[#5f6c72]">
                  {paymentLabels.optionDescription(payment)}
                </p>
              </div>
            </div>

            {/* Additional Information */}
            <section className="flex flex-col gap-6">
              <h2 className="text-[18px] leading-6 font-medium text-[#191c1f]">
                {t("additionalInfo")}
              </h2>
              <div className="flex flex-col gap-2">
                <FieldLabel optional>{t("orderNotes")}</FieldLabel>
                <textarea
                  className="h-31 w-full resize-none rounded-xs border border-[#e4e7e9] bg-white px-3.75 py-2.75 text-[14px] leading-5 text-[#191c1f] transition-colors outline-none placeholder:text-[#929fa5] focus:border-[#2da5f3]"
                  placeholder={t("notesPlaceholder")}
                  {...register("note")}
                />
              </div>
            </section>
          </div>

          {/* ── Right column: Order Summary ──────────────── */}
          <aside className="sticky top-8 w-106 flex-none">
            <div className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white pb-6">
              {/* Heading */}
              <div className="border-b border-[#e4e7e9] px-6 py-5">
                <h2 className="text-[18px] leading-6 font-medium text-[#191c1f]">
                  {t("orderSummary")}
                </h2>
              </div>

              {/* Products */}
              {items.length > 0 && (
                <div className="flex flex-col gap-4 border-b border-[#e4e7e9] px-6 py-6">
                  {items.map((item) => (
                    <div key={item.lineId} className="flex items-center gap-4">
                      <div className="h-16 w-16 flex-none overflow-hidden rounded-xs bg-[#f2f4f5]">
                        <ProductImage
                          src={item.img}
                          alt={item.name}
                          width={64}
                          height={64}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <p className="line-clamp-2 text-[14px] leading-5 text-[#191c1f]">
                          {item.name}
                        </p>
                        <div className="flex gap-1 text-[14px] leading-5">
                          <span className="text-[#5f6c72]">
                            {t("qtyTimes", { qty: item.qty })}
                          </span>
                          <span className="font-semibold text-[#2da5f3]">
                            {formatUSD(item.price)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals */}
              <div className="flex flex-col gap-3 border-b border-[#e4e7e9] px-6 py-6 text-[14px] leading-5">
                <div className="flex items-center justify-between">
                  <span className="text-[#5f6c72]">{tCart("subtotal")}</span>
                  <span className="font-medium text-[#191c1f]">
                    {formatUSD(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5f6c72]">{tCart("shipping")}</span>
                  <span className="font-medium text-[#191c1f]">
                    {shipping === 0 ? tCart("free") : formatUSD(shipping)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5f6c72]">{tCart("discount")}</span>
                  <span className="font-medium text-[#191c1f]">
                    {formatUSD(discount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5f6c72]">{tCart("tax")}</span>
                  <span className="font-medium text-[#191c1f]">
                    {formatUSD(tax)}
                  </span>
                </div>
              </div>

              {/* Total + CTA */}
              <div className="flex flex-col gap-6 px-6 pt-6">
                <div className="flex items-center justify-between text-[16px] leading-6">
                  <span className="text-[#191c1f]">{tCart("total")}</span>
                  <span className="font-semibold text-[#191c1f]">
                    {formatUSD(total)}
                  </span>
                </div>

                {formError && (
                  <p className="text-[13px] leading-5 text-red-600">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={
                    createOrder.isPending ||
                    createPayment.isPending ||
                    redirecting ||
                    items.length === 0 ||
                    !effectiveAddressId
                  }
                  className="flex h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-[3px] border-0 bg-[#fa8232] text-[16px] font-bold tracking-[0.012em] text-white uppercase transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {createOrder.isPending ||
                  createPayment.isPending ||
                  redirecting ? (
                    <>
                      <svg
                        className="animate-spin"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      >
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                      </svg>
                      {redirecting ? t("redirecting") : t("processing")}
                    </>
                  ) : (
                    <>
                      {t("placeOrder")}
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
                    </>
                  )}
                </button>
              </div>
            </div>
          </aside>
        </Container>
      </form>
    </div>
  );
}
