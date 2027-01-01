"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useOrderPayments, useCreatePayment } from "@/queries/payments";
import {
  PAYMENT_METHODS,
  getLatestPayment,
  getPaymentRedirectUrl,
  paymentStatusColor,
  usePaymentLabels,
  type PaymentMethod,
} from "@/lib/payment-status";
import { useFormatters } from "@/hooks/use-formatters";
import { getErrorMessage } from "@/lib/api/error-message";
import { useTranslations } from "next-intl";
import type { OrderResponseDto } from "@/api/main";

const NOT_PAYABLE_STATUSES = new Set([
  "cancelled",
  "refunded",
  "partially_refunded",
]);

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <div
      className={`flex h-5 w-5 flex-none items-center justify-center rounded-full border transition-colors ${
        checked
          ? "border-primary-500 bg-primary-500"
          : "border-gray-200 bg-white"
      }`}
    >
      {checked && <div className="h-2 w-2 rounded-full bg-white" />}
    </div>
  );
}

function PayNowDialog({
  order,
  label,
}: {
  order: OrderResponseDto;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("cod");
  const [error, setError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const createPayment = useCreatePayment();
  const t = useTranslations("orderPayment");
  const tCommon = useTranslations("common");
  const labels = usePaymentLabels();
  const { price: formatCurrency } = useFormatters();

  function handleOpenChange(next: boolean) {
    if (createPayment.isPending || redirecting) return;
    setError(null);
    setOpen(next);
  }

  function handleConfirm() {
    setError(null);
    createPayment.mutate(
      { order_id: order.id, method },
      {
        onSuccess: (payment) => {
          const redirectUrl = getPaymentRedirectUrl(payment);
          if (redirectUrl) {
            setRedirecting(true);
            window.location.href = redirectUrl;
            return;
          }
          setOpen(false);
        },
        onError: (err) =>
          setError(getErrorMessage(err) ?? tCommon("genericError")),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="h-11 cursor-pointer self-start rounded-[2px] bg-primary-500 px-6 text-[14px] font-bold tracking-[0.04em] text-white uppercase transition-colors hover:bg-primary-600"
        >
          {label}
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t("dialogTitle", { orderNumber: order.orderNumber })}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4 text-[14px]">
            <span className="text-gray-600">{t("amountDue")}</span>
            <span className="font-semibold text-gray-900">
              {formatCurrency(order.total)}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {PAYMENT_METHODS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setMethod(id)}
                className={`flex w-full cursor-pointer items-start gap-3 rounded-[4px] border px-4 py-3 text-left transition-colors ${
                  method === id
                    ? "border-primary-500 bg-primary-50"
                    : "border-gray-100 hover:border-gray-200"
                }`}
              >
                <div className="pt-0.5">
                  <RadioDot checked={method === id} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-medium text-gray-900">
                    {labels.optionLabel(id)}
                  </span>
                  <span className="text-[13px] text-gray-600">
                    {labels.optionDescription(id)}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {error && <p className="text-[13px] text-danger-500">{error}</p>}

          <button
            type="button"
            onClick={handleConfirm}
            disabled={createPayment.isPending || redirecting}
            className="h-11 cursor-pointer self-start rounded-[2px] bg-primary-500 px-8 text-[14px] font-bold tracking-[0.04em] text-white uppercase transition-colors hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {redirecting
              ? t("redirecting")
              : createPayment.isPending
                ? t("processing")
                : t("confirm")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function OrderPaymentPanel({ order }: { order: OrderResponseDto }) {
  const { data: payments, isPending } = useOrderPayments(order.id);
  const t = useTranslations("orderPayment");
  const labels = usePaymentLabels();
  const { price: formatCurrency, dateTime: formatDate } = useFormatters();

  const latestPayment = getLatestPayment(payments?.data);
  // Sent to the payment page, but came back without paying
  const continueUrl =
    latestPayment?.status === "pending" && order.status === "pending"
      ? getPaymentRedirectUrl(latestPayment)
      : null;

  const isPaid = latestPayment?.status === "completed";
  const canPay =
    !isPaid &&
    !NOT_PAYABLE_STATUSES.has(order.status) &&
    latestPayment?.status !== "pending";

  return (
    <div className="flex flex-col gap-4 rounded-[4px] border border-gray-100 bg-white p-6">
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-medium tracking-wide text-gray-900 uppercase">
          {t("title")}
        </p>
        {latestPayment && (
          <span
            className={`text-[13px] font-semibold ${paymentStatusColor(latestPayment.status)}`}
          >
            {labels.statusLabel(latestPayment.status)}
          </span>
        )}
      </div>

      {isPending && <p className="text-[14px] text-gray-600">{t("loading")}</p>}

      {!isPending && latestPayment && (
        <div className="flex flex-col gap-1 text-[14px] leading-5 text-gray-700">
          <p>
            {t("method")}{" "}
            <span className="font-medium text-gray-900">
              {labels.methodLabel(latestPayment.method)}
            </span>
          </p>
          <p>
            {t("amount")}{" "}
            <span className="font-medium text-gray-900">
              {formatCurrency(latestPayment.amount)}
            </span>
          </p>
          {latestPayment.status === "completed" && (
            <p className="text-gray-500">
              {t("paidOn", { date: formatDate(latestPayment.updatedAt) })}
            </p>
          )}
          {latestPayment.status === "pending" &&
            latestPayment.method === "cod" && (
              <p className="text-gray-500">{t("codPending")}</p>
            )}
          {latestPayment.status === "pending" &&
            latestPayment.method !== "cod" && (
              <p className="text-gray-500">{t("awaitingConfirmation")}</p>
            )}
          {latestPayment.status === "failed" && (
            <p className="text-danger-500">{t("lastFailed")}</p>
          )}
        </div>
      )}

      {!isPending &&
        !latestPayment &&
        !NOT_PAYABLE_STATUSES.has(order.status) && (
          <p className="text-[14px] text-gray-600">{t("notPaid")}</p>
        )}

      {continueUrl && (
        <a
          href={continueUrl}
          className="flex h-11 items-center self-start rounded-[2px] bg-primary-500 px-6 text-[14px] font-bold tracking-[0.04em] text-white uppercase no-underline transition-colors hover:bg-primary-600"
        >
          {t("continuePayment")}
        </a>
      )}

      {!isPending && canPay && (
        <PayNowDialog
          order={order}
          label={latestPayment?.status === "failed" ? t("retry") : t("payNow")}
        />
      )}
    </div>
  );
}
