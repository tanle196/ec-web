"use client";

import { Link } from "@/i18n/navigation";
import { useParams } from "next/navigation";
import { useMyOrder } from "@/queries/orders";
import type { OrderResponseDto } from "@/api/main";
import {
  OrderActivity,
  OrderProgress,
} from "@/components/account/order-tracking";
import { Container } from "@/components/commons/container";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { useTranslations } from "next-intl";
import { useFormatters } from "@/hooks/use-formatters";

function TrackOrderDetailContent({ order }: { order: OrderResponseDto }) {
  const t = useTranslations("trackOrder");
  const tOrder = useTranslations("orderDetail");
  const tCommon = useTranslations("common");
  const { price, dateTime } = useFormatters();
  const fmtDate = (d: Date) =>
    dateTime(d, { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="flex h-18 items-center bg-[#f2f4f5]">
        <Container>
          <PageBreadcrumb
            items={[
              { label: tCommon("home"), href: "/" },
              { label: t("title"), href: "/track-order" },
              { label: t("details") },
            ]}
          />
        </Container>
      </div>

      {/* Content */}
      <Container className="py-18">
        <div className="overflow-hidden rounded-[4px] border border-[#e4e7e9]">
          {/* Product Tracking */}
          <div className="flex flex-col gap-6 p-6">
            {/* Order header */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#f7e99e] bg-[#fdfae7] p-4 sm:p-6">
              <div className="flex flex-col gap-2">
                <p className="text-[20px] leading-7 font-normal text-[#191c1f]">
                  #{order.orderNumber}
                </p>
                <div className="flex items-center gap-2 text-[14px] leading-5 text-[#475156]">
                  <span>
                    {tOrder("productCount", { count: order.items.length })}
                  </span>
                  <span>•</span>
                  <span>
                    {tOrder("placedOn", { date: fmtDate(order.createdAt) })}
                  </span>
                </div>
              </div>
              <p className="text-[28px] leading-8 font-semibold text-[#2da5f3]">
                {price(order.total)}
              </p>
            </div>

            <OrderProgress status={order.status} />
          </div>

          <OrderActivity orderId={order.id} />
        </div>
      </Container>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="min-h-screen bg-white">
      <div className="h-18 bg-[#f2f4f5]" />
      <Container className="py-18">
        <div className="flex animate-pulse flex-col gap-6 rounded-[4px] border border-[#e4e7e9] p-6">
          <div className="h-20 rounded-[4px] bg-[#f2f4f5]" />
          <div className="h-5 w-56 rounded bg-[#f2f4f5]" />
          <div className="h-8 rounded bg-[#f2f4f5]" />
        </div>
      </Container>
    </div>
  );
}

function NotFoundState() {
  const t = useTranslations("trackOrder");
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col gap-4 text-center">
        <p className="text-[18px] font-medium text-[#191c1f]">
          {t("notFound")}
        </p>
        <Link
          href="/track-order"
          className="text-[14px] text-[#2da5f3] no-underline hover:underline"
        >
          ← {t("back")}
        </Link>
      </div>
    </div>
  );
}

export default function TrackOrderDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const { data: order, isLoading, isError } = useMyOrder(id);

  if (isLoading) return <LoadingState />;
  if (isError || !order) return <NotFoundState />;

  return <TrackOrderDetailContent order={order} />;
}
