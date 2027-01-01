"use client";

import { Link } from "@/i18n/navigation";
import { useParams } from "next/navigation";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { Container } from "@/components/commons/container";
import { OrderPaymentPanel } from "@/components/account/order-payment-panel";
import {
  OrderActivity,
  OrderProgress,
} from "@/components/account/order-tracking";
import { OrderRefundPanel } from "@/components/account/order-refund-panel";
import { useMyOrder, useCancelOrder } from "@/queries/orders";
import { useFormatters } from "@/hooks/use-formatters";
import { useTranslations } from "next-intl";
import { formatAddress } from "@/lib/address";
import type { AddressResponseDto, OrderResponseDto } from "@/api/main";

type ShippingAddress = Pick<
  AddressResponseDto,
  | "fullName"
  | "phone"
  | "addressLine1"
  | "addressLine2"
  | "city"
  | "province"
  | "country"
>;

/** The address as it was when the order was placed; null on older orders. */
function getShippingAddress(order: OrderResponseDto) {
  // Returned by the API but missing from the generated SDK types
  return (
    (order as { shippingAddress?: ShippingAddress | null }).shippingAddress ??
    null
  );
}

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = typeof params.id === "string" ? params.id : "";

  const { data: order, isPending } = useMyOrder(orderId);
  const cancelOrder = useCancelOrder();
  const t = useTranslations("orderDetail");
  const tAccount = useTranslations("account");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("accountNav");
  const tCart = useTranslations("cart");
  const { price: formatCurrency, dateTime: formatDate } = useFormatters();

  if (isPending) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Container className="py-6 pb-20">
          <p className="text-[14px] text-gray-600">{t("loading")}</p>
        </Container>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Container className="py-6 pb-20">
          <p className="text-[14px] text-gray-600">{t("notFound")}</p>
        </Container>
      </div>
    );
  }

  const address = getShippingAddress(order);
  const canCancel = order.status === "pending" || order.status === "confirmed";

  return (
    <div className="min-h-screen bg-gray-50">
      <Container className="py-6 pb-20">
        <PageBreadcrumb
          items={[
            { label: tCommon("home"), href: "/" },
            { label: tAccount("breadcrumb"), href: "/account" },
            { label: tNav("orderHistory"), href: "/account/orders" },
            { label: t("breadcrumb") },
          ]}
        />

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8 xl:gap-18">
          <DashboardSidebar />

          {/* Main content */}
          <div className="flex min-w-0 flex-1 flex-col gap-6">
            {/* Page header */}
            <div className="flex items-center justify-between">
              <Link
                href="/account/orders"
                className="flex items-center gap-2 text-[14px] font-medium text-gray-900 no-underline transition-colors hover:text-primary-500"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M13 4l-6 6 6 6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {t("title")}
              </Link>
              {canCancel && (
                <button
                  onClick={() => cancelOrder.mutate(order.id)}
                  disabled={cancelOrder.isPending}
                  className="flex cursor-pointer items-center gap-2 text-[14px] font-semibold text-danger-500 transition-colors hover:text-danger-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cancelOrder.isPending ? t("cancelling") : t("cancel")}
                </button>
              )}
            </div>

            {/* Order card + progress + activity */}
            <div className="rounded-[4px] border border-gray-100 bg-white">
              <div className="flex flex-col gap-6 p-4 sm:p-6">
                {/* Order summary */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#f7e99e] bg-[#fdfae7] p-4 sm:px-6 sm:py-5">
                  <div className="flex flex-col gap-1">
                    <p className="text-[20px] leading-7 font-normal text-gray-900">
                      {order.orderNumber}
                    </p>
                    <p className="text-[14px] text-gray-700">
                      {t("productCount", {
                        count: order.items.reduce((s, i) => s + i.quantity, 0),
                      })}
                      <span className="mx-2">·</span>
                      {t("placedOn", { date: formatDate(order.createdAt) })}
                    </p>
                  </div>
                  <p className="text-[28px] leading-8 font-semibold text-secondary-500">
                    {formatCurrency(order.total)}
                  </p>
                </div>

                <OrderProgress status={order.status} />
              </div>

              <OrderActivity orderId={order.id} />
            </div>

            {/* Payment */}
            <OrderPaymentPanel order={order} />

            {/* Refund */}
            <OrderRefundPanel order={order} />

            {/* Product table */}
            <div className="rounded-[4px] border border-gray-100 bg-white">
              <div className="flex h-13 items-center border-b border-gray-100 px-6">
                <span className="text-[14px] font-medium tracking-wide text-gray-900 uppercase">
                  {t("productTable", {
                    count: order.items.length.toString().padStart(2, "0"),
                  })}
                </span>
              </div>
              {/* Column headers */}
              <div className="hidden grid-cols-[1fr_100px_100px_100px] gap-4 border-b border-gray-100 bg-gray-50 px-6 py-[10px] text-[12px] font-medium text-gray-700 uppercase md:grid">
                <span>{tCart("colProducts")}</span>
                <span>{tCart("colPrice")}</span>
                <span>{tCart("colQuantity")}</span>
                <span>{tCart("colSubtotal")}</span>
              </div>
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-gray-100 px-4 py-4 last:border-b-0 sm:px-6 md:grid md:grid-cols-[1fr_100px_100px_100px]"
                >
                  <div className="flex w-full min-w-0 items-center gap-4">
                    <div className="h-14 w-14 flex-none rounded-[4px] border border-gray-100 bg-gray-50" />
                    <div className="flex flex-col gap-1">
                      <p className="line-clamp-2 text-[14px] leading-5 text-gray-900">
                        {item.productName}
                      </p>
                    </div>
                  </div>
                  <span className="text-[14px] text-gray-700">
                    {formatCurrency(item.unitPrice)}
                  </span>
                  <span className="text-[14px] text-gray-700">
                    x{item.quantity}
                  </span>
                  <span className="text-[14px] font-medium text-gray-900">
                    {formatCurrency(item.total)}
                  </span>
                </div>
              ))}
              <div className="flex flex-col items-end gap-2 px-4 py-4 text-[14px] sm:px-6">
                <div className="flex gap-8">
                  <span className="text-gray-600">{tCart("subtotal")}</span>
                  <span className="w-32 text-right text-gray-900">
                    {formatCurrency(order.subtotal)}
                  </span>
                </div>
                <div className="flex gap-8">
                  <span className="text-gray-600">{t("shippingFee")}</span>
                  <span className="w-32 text-right text-gray-900">
                    {formatCurrency(order.shippingFee)}
                  </span>
                </div>
                {order.discount > 0 && (
                  <div className="flex gap-8">
                    <span className="text-gray-600">{tCart("discount")}</span>
                    <span className="w-32 text-right text-danger-500">
                      -{formatCurrency(order.discount)}
                    </span>
                  </div>
                )}
                <div className="flex gap-8">
                  <span className="font-semibold text-gray-900">
                    {tCart("total")}
                  </span>
                  <span className="w-32 text-right font-semibold text-gray-900">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Address / Notes */}
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Delivery Address */}
              <div className="flex flex-col gap-3 rounded-[4px] border border-gray-100 bg-white p-6">
                <p className="text-[14px] font-medium tracking-wide text-gray-900 uppercase">
                  {t("deliveryAddress")}
                </p>
                {address ? (
                  <div className="flex flex-col gap-1 text-[14px] leading-5 wrap-break-word text-gray-700">
                    <p className="font-medium text-gray-900">
                      {address.fullName}
                    </p>
                    <p>{formatAddress(address)}</p>
                    <p>{t("phoneNumber", { phone: address.phone })}</p>
                  </div>
                ) : (
                  <p className="text-[14px] text-gray-600">{t("noAddress")}</p>
                )}
              </div>

              {/* Order Notes */}
              <div className="flex flex-col gap-3 rounded-[4px] border border-gray-100 bg-white p-6">
                <p className="text-[14px] font-medium tracking-wide text-gray-900 uppercase">
                  {t("notes")}
                </p>
                <p className="text-[14px] leading-5 text-gray-700">
                  {typeof order.notes === "string" && order.notes
                    ? order.notes
                    : t("noNotes")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
