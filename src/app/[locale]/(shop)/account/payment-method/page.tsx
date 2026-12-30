"use client";

import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { PaymentCards } from "@/components/account/payment-card";
import { Container } from "@/components/commons/container";
import { useMyPayments } from "@/queries/payments";
import { useTranslations } from "next-intl";

export default function PaymentMethodPage() {
  const { data: payments, isPending: paymentsPending } = useMyPayments({
    limit: 10,
  });
  const t = useTranslations("account");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("accountNav");

  return (
    <div className="min-h-screen bg-gray-50">
      <Container className="py-6 pb-20">
        <PageBreadcrumb
          items={[
            { label: tCommon("home"), href: "/" },
            { label: t("breadcrumb"), href: "/account" },
            { label: tNav("paymentMethod") },
          ]}
        />

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8 xl:gap-18">
          <DashboardSidebar />

          {/* Main content */}
          <div className="flex min-w-0 flex-1 flex-col gap-6">
            {/* Payment History */}
            <div className="rounded-[4px] border border-gray-100 bg-white">
              {/* Section header */}
              <div className="flex h-13 items-center justify-between border-b border-gray-100 px-6">
                <span className="text-[14px] font-medium tracking-wide text-gray-900 uppercase">
                  {t("paymentHistory")}
                </span>
              </div>

              {/* Cards */}
              <div className="p-4 sm:p-6">
                {paymentsPending && (
                  <p className="text-[14px] text-gray-600">
                    {t("loadingPayments")}
                  </p>
                )}
                {!paymentsPending && payments?.data.length === 0 && (
                  <p className="text-[14px] text-gray-600">{t("noPayments")}</p>
                )}
                {!!payments?.data.length && (
                  <PaymentCards payments={payments.data} />
                )}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
