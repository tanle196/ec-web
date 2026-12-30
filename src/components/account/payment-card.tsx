"use client";

import { useTranslations } from "next-intl";
import type { PaymentResponseDto } from "@/api/main";
import { useFormatters } from "@/hooks/use-formatters";
import { usePaymentLabels } from "@/lib/payment-status";

const GRADIENTS = [
  "radial-gradient(circle at 0 0, #1b6392, #124261)",
  "radial-gradient(circle at 0 0, #248e1d, #1b6b16)",
  "radial-gradient(circle at 0 0, #8e1d6b, #61124f)",
  "radial-gradient(circle at 0 0, #8e6b1d, #614a12)",
];

/** Payments as cards: as many equal columns as fit, one on phones. */
export function PaymentCards({ payments }: { payments: PaymentResponseDto[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,264px),1fr))] gap-4 lg:gap-6">
      {payments.map((payment, i) => (
        <PaymentCard
          key={payment.id}
          payment={payment}
          background={GRADIENTS[i % GRADIENTS.length]}
        />
      ))}
    </ul>
  );
}

function PaymentCard({
  payment,
  background,
}: {
  payment: PaymentResponseDto;
  background: string;
}) {
  const t = useTranslations("account");
  const { price, dateTime } = useFormatters();
  const { methodLabel, statusLabel } = usePaymentLabels();

  return (
    <li
      className="flex min-h-49 min-w-0 flex-col justify-between gap-4 rounded-[4px] p-6 text-white"
      style={{ background }}
    >
      <p className="text-[18px] leading-6 font-semibold">
        {price(payment.amount)}
      </p>
      <div>
        <p className="mb-1 text-[11px] font-medium tracking-widest uppercase opacity-70">
          {t("method")}
        </p>
        <p className="text-[16px] leading-6">{methodLabel(payment.method)}</p>
      </div>
      {/* Wraps the date below when the status is long */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="text-[13px] leading-5 font-bold tracking-wide uppercase">
          {statusLabel(payment.status)}
        </span>
        <span className="text-[12px] leading-5 opacity-80">
          {dateTime(payment.createdAt)}
        </span>
      </div>
    </li>
  );
}
