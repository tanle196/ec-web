"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { AddressResponseDto, OrderResponseDto } from "@/api/main";
import { useFormatters } from "@/hooks/use-formatters";
import { formatAddress } from "@/lib/address";
import { usePaymentLabels, type PaymentMethod } from "@/lib/payment-status";
import { OrderLines, TotalRow } from "./order-lines";

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-gray-600">{label}</dt>
      <dd className="mt-1 wrap-break-word text-gray-900">{children}</dd>
    </div>
  );
}

/** What was ordered, where it goes and what it costs. */
export function OrderReceipt({
  order,
  address,
  paymentMethod,
}: {
  order: OrderResponseDto;
  address?: AddressResponseDto;
  paymentMethod?: PaymentMethod;
}) {
  const t = useTranslations("checkout");
  const tCart = useTranslations("cart");
  const { price, dateTime } = useFormatters();
  const { optionLabel } = usePaymentLabels();
  // Generated as an object type but a string at runtime
  const notes: unknown = order.notes;

  return (
    <div className="w-full max-w-160 divide-y divide-gray-100 rounded-[4px] border border-gray-100 text-left">
      <dl className="grid gap-4 px-4 py-5 text-[14px] leading-5 sm:grid-cols-2 sm:px-6">
        <Detail label={t("orderNumber")}>
          <span className="font-semibold">{order.orderNumber}</span>
        </Detail>
        <Detail label={t("orderDate")}>{dateTime(order.createdAt)}</Detail>
        {address && (
          <Detail label={t("shippingAddress")}>
            {address.fullName} · {address.phone}
            <br />
            {formatAddress(address)}
          </Detail>
        )}
        {paymentMethod && (
          <Detail label={t("paymentOption")}>
            {optionLabel(paymentMethod)}
          </Detail>
        )}
        {typeof notes === "string" && notes && (
          <Detail label={t("orderNotes")}>{notes}</Detail>
        )}
      </dl>
      <div className="px-4 py-5 sm:px-6">
        <OrderLines
          lines={order.items.map((item) => {
            const variant: unknown = item.variantName;
            return {
              id: item.id,
              name: item.productName,
              detail: typeof variant === "string" ? variant : undefined,
              price: item.unitPrice,
              qty: item.quantity,
            };
          })}
        />
      </div>
      <div className="flex flex-col gap-3 px-4 py-5 sm:px-6">
        <TotalRow label={tCart("subtotal")}>{price(order.subtotal)}</TotalRow>
        <TotalRow label={tCart("shipping")}>
          {order.shippingFee === 0 ? tCart("free") : price(order.shippingFee)}
        </TotalRow>
        {order.discount > 0 && (
          <TotalRow label={tCart("discount")}>
            -{price(order.discount)}
          </TotalRow>
        )}
        <TotalRow label={tCart("total")} strong>
          {price(order.total)}
        </TotalRow>
      </div>
    </div>
  );
}
