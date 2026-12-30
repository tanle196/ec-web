"use client";

import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { OrderListItemDto } from "@/api/main";
import { useFormatters } from "@/hooks/use-formatters";
import { Link } from "@/i18n/navigation";
import { orderStatusColor, useOrderStatusLabel } from "@/lib/order-status";
import { cn } from "@/lib/utils";

/** Shared by the header and the rows so their columns always line up. */
const COLUMNS =
  "md:grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)_116px] md:items-center md:gap-4";

/** Orders as a table; each order becomes a small card on phones. */
export function OrdersTable({
  orders,
  emptyText,
  onHover,
}: {
  orders: OrderListItemDto[];
  /** Shown when there are no orders (or they are still loading). */
  emptyText: string;
  onHover?: (order: OrderListItemDto | null) => void;
}) {
  const t = useTranslations("account");
  const { price, dateTime } = useFormatters();
  const statusLabel = useOrderStatusLabel();

  return (
    <>
      <div
        className={cn(
          "hidden border-b border-gray-100 bg-gray-50 px-6 py-2.5 text-[12px] font-medium text-gray-700 uppercase",
          COLUMNS,
        )}
      >
        <span>{t("colOrderId")}</span>
        <span>{t("colStatus")}</span>
        <span>{t("colDate")}</span>
        <span>{t("colTotal")}</span>
        <span>{t("colAction")}</span>
      </div>
      {orders.length === 0 && (
        <p className="p-4 text-[14px] text-gray-600 sm:p-6">{emptyText}</p>
      )}
      {orders.map((order) => (
        <div
          key={order.id}
          className={cn(
            "grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 border-b border-gray-100 px-4 py-3 text-[14px] leading-5 transition-colors last:border-b-0 hover:bg-gray-50 sm:px-6",
            COLUMNS,
          )}
          onMouseEnter={onHover && (() => onHover(order))}
          onMouseLeave={onHover && (() => onHover(null))}
        >
          <span className="font-medium wrap-break-word text-gray-900">
            {order.orderNumber}
          </span>
          <span
            className={cn(
              "text-right font-semibold md:text-left",
              orderStatusColor(order.status),
            )}
          >
            {statusLabel(order.status)}
          </span>
          <span className="text-gray-600">{dateTime(order.createdAt)}</span>
          <span className="text-right text-gray-700 md:text-left">
            {price(order.total)}
          </span>
          <Link
            href={`/account/orders/${order.id}`}
            className="mt-1 flex items-center gap-2 font-semibold text-secondary-500 no-underline transition-colors hover:text-secondary-600 md:mt-0"
          >
            {t("viewDetails")}
            <ArrowRightIcon aria-hidden className="size-4" />
          </Link>
        </div>
      ))}
    </>
  );
}
