"use client";

import { useState } from "react";
import {
  ViewedProductCard,
  ViewedProductSkeleton,
} from "@/components/account/viewed-products";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { Container } from "@/components/commons/container";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { useFormatters } from "@/hooks/use-formatters";
import { Link } from "@/i18n/navigation";
import { useViewedProducts, type ViewedProduct } from "@/queries/products";
import { useBrowsingHistoryStore } from "@/stores/browsing-history-store";
import { useTranslations } from "next-intl";

const PAGE_SIZE = 12;

/** Groups the views (most recent first) by the customer's local day. */
function groupByDay(views: ViewedProduct[]) {
  const groups: { day: string; views: ViewedProduct[] }[] = [];
  for (const view of views) {
    const day = new Date(view.viewedAt).toDateString();
    const last = groups.at(-1);
    if (last?.day === day) last.views.push(view);
    else groups.push({ day, views: [view] });
  }
  return groups;
}

function HistoryToggle() {
  const t = useTranslations("history");
  const enabled = useBrowsingHistoryStore((s) => s.enabled);
  const setEnabled = useBrowsingHistoryStore((s) => s.setEnabled);
  const label = enabled ? t("turnOff") : t("turnOn");

  return (
    <div className="flex items-center gap-2">
      <span className="text-[13px] text-gray-600">{label}</span>
      <button
        type="button"
        onClick={() => setEnabled(!enabled)}
        role="switch"
        aria-checked={enabled}
        aria-label={t("switchLabel")}
        className={`relative h-5 w-10 flex-none cursor-pointer rounded-full transition-colors ${
          enabled ? "bg-primary-500" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0 h-4 w-4 rounded-full bg-white shadow transition-transform ${
            enabled ? "translate-x-5.5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function BrowsingHistoryPage() {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const t = useTranslations("history");
  const tAccount = useTranslations("account");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("accountNav");
  const { dateTime } = useFormatters();
  const enabled = useBrowsingHistoryStore((s) => s.enabled);
  const { views, total, isError } = useViewedProducts(limit);

  return (
    <div className="min-h-screen bg-gray-50">
      <Container className="py-6 pb-20">
        <PageBreadcrumb
          items={[
            { label: tCommon("home"), href: "/" },
            { label: tAccount("breadcrumb"), href: "/account" },
            { label: tNav("browsingHistory") },
          ]}
        />

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8 xl:gap-18">
          <DashboardSidebar />

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h1 className="text-[20px] font-semibold text-gray-900">
                {tNav("browsingHistory")}
              </h1>
              <HistoryToggle />
            </div>

            {!enabled && (
              <p className="mb-4 text-[14px] text-gray-600">{t("paused")}</p>
            )}

            {isError && (
              <p role="status" className="mb-4 text-[14px] text-gray-600">
                {t("loadError")}
              </p>
            )}

            {!isError && views.length === 0 && total <= limit && (
              <div className="flex flex-col items-start gap-4 rounded-[4px] border border-gray-100 bg-white p-6">
                <p className="text-[14px] text-gray-600">{t("empty")}</p>
                <Link
                  href="/search"
                  className="text-[14px] font-semibold text-primary-500 no-underline hover:text-primary-600"
                >
                  {t("browse")}
                </Link>
              </div>
            )}

            {groupByDay(views).map((group) => (
              <section key={group.day} className="mb-6">
                <h2 className="mb-3 text-[13px] font-medium tracking-wide text-gray-500 uppercase">
                  {dateTime(group.day, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                  {group.views.map(({ productId, product }) =>
                    product ? (
                      <ViewedProductCard key={productId} product={product} />
                    ) : (
                      <ViewedProductSkeleton key={productId} />
                    ),
                  )}
                </div>
              </section>
            ))}

            {total > limit && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setLimit((n) => n + PAGE_SIZE)}
                  className="h-11 cursor-pointer rounded-[2px] border-2 border-primary-500 px-8 text-[14px] font-bold tracking-[0.04em] text-primary-500 uppercase transition-colors hover:bg-primary-50"
                >
                  {t("loadMore")}
                </button>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
