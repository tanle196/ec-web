"use client";

import { ArrowRightIcon, CircleCheckIcon, CircleXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { Container } from "@/components/commons/container";
import { Link } from "@/i18n/navigation";

/** Shown when the customer comes back from the payment provider. */
export function PaymentResult({
  paid,
  orderId,
}: {
  paid: boolean;
  orderId: string | null;
}) {
  const t = useTranslations("checkoutResult");
  const tCheckout = useTranslations("checkout");
  const tCart = useTranslations("cart");
  const tCommon = useTranslations("common");
  const Icon = paid ? CircleCheckIcon : CircleXIcon;

  return (
    <div className="min-h-screen bg-white">
      <div className="flex h-18 items-center bg-gray-50">
        <Container>
          <PageBreadcrumb
            items={[
              { label: tCommon("home"), href: "/" },
              { label: tCart("title"), href: "/cart" },
              { label: tCheckout("title") },
            ]}
          />
        </Container>
      </div>

      <Container className="flex flex-col items-center gap-8 py-24 text-center">
        <div className="flex flex-col items-center gap-3">
          <Icon
            aria-hidden
            strokeWidth={1.5}
            className={`mb-3 size-20 ${paid ? "text-success-500" : "text-danger-500"}`}
          />
          <h1 className="text-[24px] leading-8 font-semibold text-gray-900">
            {t(paid ? "successTitle" : "cancelTitle")}
          </h1>
          <p className="max-w-106 text-[14px] leading-5 text-gray-600">
            {t(paid ? "successText" : "cancelText")}
          </p>
        </div>

        <div className="flex w-full flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="flex h-12 items-center justify-center rounded-[3px] border-2 border-primary-100 px-6 text-[14px] font-bold text-primary-500 uppercase no-underline transition-colors hover:bg-primary-50"
          >
            {t("continueShopping")}
          </Link>
          <Link
            href={orderId ? `/account/orders/${orderId}` : "/account/orders"}
            className="flex h-12 items-center justify-center gap-2 rounded-[3px] bg-primary-500 px-6 text-[14px] font-bold text-white uppercase no-underline transition-colors hover:bg-primary-600"
          >
            {t(paid ? "viewOrder" : "retryPayment")}
            <ArrowRightIcon aria-hidden className="size-5" />
          </Link>
        </div>
      </Container>
    </div>
  );
}
