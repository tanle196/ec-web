"use client";

import {
  BanknoteIcon,
  CreditCardIcon,
  LandmarkIcon,
  QrCodeIcon,
  type LucideIcon,
} from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { usePaymentLabels } from "@/lib/payment-status";
import { CheckoutSection, optionCardClass } from "./checkout-section";

/**
 * Methods the API can take money with. MoMo and ZaloPay have no gateway yet:
 * the API rejects them, but only after the order has been placed.
 */
export const CHECKOUT_PAYMENT_METHODS = [
  "cod",
  "vnpay",
  "stripe",
  "bank_transfer",
] as const;

const ICONS: Record<(typeof CHECKOUT_PAYMENT_METHODS)[number], LucideIcon> = {
  cod: BanknoteIcon,
  vnpay: QrCodeIcon,
  stripe: CreditCardIcon,
  bank_transfer: LandmarkIcon,
};

export function PaymentPicker({ field }: { field: UseFormRegisterReturn }) {
  const t = useTranslations("checkout");
  const { optionLabel, optionDescription } = usePaymentLabels();
  return (
    <CheckoutSection title={t("paymentOption")}>
      <div
        role="radiogroup"
        aria-label={t("paymentOption")}
        className="grid gap-3 sm:grid-cols-2"
      >
        {CHECKOUT_PAYMENT_METHODS.map((method) => {
          const Icon = ICONS[method];
          return (
            <label key={method} className={optionCardClass}>
              <input
                type="radio"
                value={method}
                className="mt-0.5 size-4 flex-none accent-primary-500 outline-none"
                {...field}
              />
              <span className="min-w-0 flex-1 leading-5">
                <span className="block text-[14px] font-medium text-gray-900">
                  {optionLabel(method)}
                </span>
                <span className="mt-0.5 block text-[13px] text-gray-600">
                  {optionDescription(method)}
                </span>
              </span>
              <Icon
                aria-hidden
                strokeWidth={1.5}
                className="size-6 flex-none text-gray-600"
              />
            </label>
          );
        })}
      </div>
    </CheckoutSection>
  );
}
