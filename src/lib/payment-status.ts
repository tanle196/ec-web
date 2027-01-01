import { useTranslations } from "next-intl";
import type { PaymentResponseDto } from "@/api/main";

export type PaymentMethod = PaymentResponseDto["method"];
export type PaymentStatus = PaymentResponseDto["status"];

/**
 * Methods customers can choose. The API also knows Stripe, bank transfer,
 * MoMo and ZaloPay; offer one only once customers can really pay with it,
 * because the order is placed before the payment is tried.
 */
export const PAYMENT_METHODS = [
  "cod",
  "vnpay",
] as const satisfies PaymentMethod[];

/** Translators for payment method names, descriptions and statuses. */
export function usePaymentLabels() {
  const t = useTranslations("payment");
  return {
    methodLabel: (method: PaymentMethod) => t(`method.${method}`),
    /** Checkout-facing name (e.g. Stripe is shown as "Credit / Debit Card"). */
    optionLabel: (method: PaymentMethod) => t(`option.${method}.label`),
    optionDescription: (method: PaymentMethod) =>
      t(`option.${method}.description`),
    statusLabel: (status: PaymentStatus) => t(`status.${status}`),
  };
}

export function getLatestPayment(payments: PaymentResponseDto[] = []) {
  return payments.reduce<PaymentResponseDto | null>(
    (latest, p) => (!latest || p.createdAt > latest.createdAt ? p : latest),
    null,
  );
}

export function paymentStatusColor(status: PaymentStatus) {
  switch (status) {
    case "completed":
      return "text-success-500";
    case "pending":
      return "text-primary-500";
    case "failed":
      return "text-danger-500";
    case "refunded":
    case "partially_refunded":
      return "text-gray-600";
  }
}

/**
 * Gateway-backed methods (currently Stripe) return a hosted checkout URL in
 * `payment.metadata.checkoutUrl` — the user must be redirected there to
 * finish paying. Methods with no gateway (cod, bank_transfer, ...) don't set
 * this, so the payment is already in its final actionable state.
 */
export function getPaymentRedirectUrl(
  payment: PaymentResponseDto,
): string | null {
  // The generated OpenAPI type wrongly declares checkoutUrl as an object;
  // at runtime it is a string, so narrow from unknown.
  const url: unknown = payment.metadata?.checkoutUrl;
  return typeof url === "string" && url.length > 0 ? url : null;
}
