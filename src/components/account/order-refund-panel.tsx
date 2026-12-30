"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useOrderPayments } from "@/queries/payments";
import {
  useOrderRefundRequests,
  useCreateRefundRequest,
} from "@/queries/refunds";
import {
  refundRequestStatusColor,
  useRefundRequestStatusLabel,
} from "@/lib/refund-status";
import { useFormatters } from "@/hooks/use-formatters";
import { getErrorMessage } from "@/lib/api/error-message";
import { useTranslations } from "next-intl";
import type { OrderResponseDto } from "@/api/main";

const REFUNDABLE_PAYMENT_STATUSES = new Set([
  "completed",
  "partially_refunded",
]);

type T = ReturnType<typeof useTranslations<"orderRefund">>;

function makeRefundSchema(t: T) {
  return z
    .object({
      items: z.array(
        z.object({ orderItemId: z.string(), quantity: z.number().min(0) }),
      ),
      reason: z.string().min(1, t("errors.reason")),
    })
    .refine((data) => data.items.some((i) => i.quantity > 0), {
      message: t("errors.items"),
      path: ["items"],
    });
}

type RefundFormValues = z.infer<ReturnType<typeof makeRefundSchema>>;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[12px] text-danger-500">{message}</p>;
}

function QuantityStepper({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-none items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        disabled={value <= 0}
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>
      <span className="w-6 text-center text-[14px] text-gray-900">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}

function defaultRefundValues(order: OrderResponseDto): RefundFormValues {
  return {
    items: order.items.map((item) => ({ orderItemId: item.id, quantity: 0 })),
    reason: "",
  };
}

function RequestRefundDialog({
  order,
  paymentId,
}: {
  order: OrderResponseDto;
  paymentId: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const createRefundRequest = useCreateRefundRequest();
  const t = useTranslations("orderRefund");
  const tCommon = useTranslations("common");
  const { price: formatCurrency } = useFormatters();

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<RefundFormValues>({
    resolver: zodResolver(makeRefundSchema(t)),
    defaultValues: defaultRefundValues(order),
  });

  const items = useWatch({ control, name: "items" });

  function handleOpenChange(next: boolean) {
    if (createRefundRequest.isPending) return;
    setError(null);
    if (!next) reset(defaultRefundValues(order));
    setOpen(next);
  }

  const onSubmit = handleSubmit((values) => {
    setError(null);
    const items = values.items
      .filter((i) => i.quantity > 0)
      .map((i) => ({ order_item_id: i.orderItemId, quantity: i.quantity }));

    createRefundRequest.mutate(
      { payment_id: paymentId, items, reason: values.reason.trim() },
      {
        onSuccess: () => handleOpenChange(false),
        onError: (err) =>
          setError(getErrorMessage(err) ?? tCommon("genericError")),
      },
    );
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="h-11 cursor-pointer self-start rounded-[2px] border border-gray-200 px-6 text-[14px] font-bold tracking-[0.04em] text-gray-900 uppercase transition-colors hover:bg-gray-50"
        >
          {t("request")}
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {t("dialogTitle", { orderNumber: order.orderNumber })}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-medium text-gray-700">
              {t("selectItems")}
            </p>
            <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
              {order.items.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded-[4px] border border-gray-100 px-4 py-3"
                >
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-[14px] text-gray-900">
                      {item.productName}
                    </span>
                    <span className="text-[13px] text-gray-600">
                      {formatCurrency(item.unitPrice)} × {item.quantity}
                    </span>
                  </div>
                  <QuantityStepper
                    value={items?.[index]?.quantity ?? 0}
                    max={item.quantity}
                    onChange={(value) =>
                      setValue(`items.${index}.quantity`, value, {
                        shouldValidate: true,
                      })
                    }
                  />
                </div>
              ))}
            </div>
            <FieldError message={errors.items?.message} />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="refund-reason"
              className="text-[13px] font-medium text-gray-700"
            >
              {t("reason")}
            </label>
            <Textarea
              id="refund-reason"
              placeholder={t("reasonPlaceholder")}
              rows={3}
              {...register("reason")}
            />
            <FieldError message={errors.reason?.message} />
          </div>

          {error && <p className="text-[13px] text-danger-500">{error}</p>}

          <button
            type="submit"
            disabled={createRefundRequest.isPending}
            className="h-11 cursor-pointer self-start rounded-[2px] bg-primary-500 px-8 text-[14px] font-bold tracking-[0.04em] text-white uppercase transition-colors hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {createRefundRequest.isPending ? t("submitting") : t("submit")}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function OrderRefundPanel({ order }: { order: OrderResponseDto }) {
  const { data: payments } = useOrderPayments(order.id);
  const { data: refundRequests, isPending } = useOrderRefundRequests(order.id);
  const t = useTranslations("orderRefund");
  const statusLabel = useRefundRequestStatusLabel();
  const { price: formatCurrency, dateTime: formatDate } = useFormatters();

  const latestPayment = useMemo(() => {
    if (!payments?.data.length) return null;
    return [...payments.data].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0];
  }, [payments]);

  const requests = useMemo(
    () =>
      [...(refundRequests?.data ?? [])].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [refundRequests],
  );

  const hasPendingRequest = requests.some((r) => r.status === "pending");

  const canRequestRefund =
    !!latestPayment &&
    REFUNDABLE_PAYMENT_STATUSES.has(latestPayment.status) &&
    !hasPendingRequest;

  if (!isPending && requests.length === 0 && !canRequestRefund) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4 rounded-[4px] border border-gray-100 bg-white p-6">
      <p className="text-[14px] font-medium tracking-wide text-gray-900 uppercase">
        {t("title")}
      </p>

      {requests.length > 0 && (
        <div className="flex flex-col gap-3">
          {requests.map((request) => (
            <div
              key={request.id}
              className="flex items-center justify-between gap-4 rounded-[4px] border border-gray-100 px-4 py-3"
            >
              <div className="flex flex-col gap-1 text-[14px] leading-5">
                <span className="text-gray-900">
                  {formatCurrency(request.amount)} ·{" "}
                  {t("itemCount", {
                    count: request.items.reduce((s, i) => s + i.quantity, 0),
                  })}
                </span>
                <span className="text-[13px] text-gray-500">
                  {t("requestedOn", { date: formatDate(request.createdAt) })}
                </span>
              </div>
              <span
                className={`flex-none text-[13px] font-semibold ${refundRequestStatusColor(request.status)}`}
              >
                {statusLabel(request.status)}
              </span>
            </div>
          ))}
        </div>
      )}

      {canRequestRefund && latestPayment && (
        <RequestRefundDialog order={order} paymentId={latestPayment.id} />
      )}
    </div>
  );
}
