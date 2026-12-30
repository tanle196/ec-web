"use client";

import { Link } from "@/i18n/navigation";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { OrdersTable } from "@/components/account/orders-table";
import { isOrderCompleted, isOrderInProgress } from "@/lib/order-status";
import { PaymentCards } from "@/components/account/payment-card";
import { Container } from "@/components/commons/container";
import Image from "next/image";
import { useGetProfile } from "@/queries/auth";
import { useAddresses } from "@/queries/addresses";
import { useMyOrders } from "@/queries/orders";
import { useMyPayments } from "@/queries/payments";
import { useTranslations } from "next-intl";

const imgUserAvatar = "/images/avatar-15.webp";
const imgProduct1 = "/images/earbuds-colors.webp";
const imgProduct2 = "/images/galaxy.webp";
const imgProduct3 = "/images/hdmi.webp";
const imgProduct4 = "/images/washer.webp";

const BROWSING_PRODUCTS: {
  img: string;
  name: string;
  rating: number;
  reviews: number;
  price: string;
  badge: { key: "hot" | "bestDeals"; color: string } | null;
}[] = [
  {
    img: imgProduct1,
    name: "TOZO T6 True Wireless Earbuds Bluetooth Headphon...",
    rating: 5,
    reviews: 738,
    price: "$70",
    badge: { key: "hot", color: "bg-danger-500" },
  },
  {
    img: imgProduct2,
    name: "Samsung Electronics Samsung Galaxy S21 5G",
    rating: 5,
    reviews: 536,
    price: "$2,300",
    badge: null,
  },
  {
    img: imgProduct3,
    name: "Amazon Basics High-Speed HDMI Cable (18 Gbps, 4K/6...",
    rating: 5,
    reviews: 423,
    price: "$360",
    badge: { key: "bestDeals", color: "bg-secondary-500" },
  },
  {
    img: imgProduct4,
    name: "Portable Washing Machine, 11lbs capacity Model 18NMF...",
    rating: 4,
    reviews: 816,
    price: "$80",
    badge: null,
  },
];

function StarRating({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <div className="flex items-center">
      {Array.from({ length: max }, (_, i) => (
        <svg
          key={i}
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
        >
          <path
            d="M8 1.5l1.76 3.57 3.94.57-2.85 2.78.67 3.93L8 10.27l-3.52 1.08.67-3.93L2.3 5.64l3.94-.57L8 1.5z"
            fill={i < rating ? "#FA8232" : "none"}
            stroke={i < rating ? "#FA8232" : "#ADB7BC"}
            strokeWidth="1.2"
          />
        </svg>
      ))}
    </div>
  );
}

function SectionHeading({
  title,
  action,
  actionHref,
}: {
  title: string;
  action?: string;
  actionHref?: string;
}) {
  return (
    <div className="flex h-13 items-center justify-between border-b border-gray-100 px-6">
      <span className="text-[14px] font-medium tracking-wide text-gray-900 uppercase">
        {title}
      </span>
      {action && (
        <Link
          href={actionHref ?? "#"}
          className="flex items-center gap-2 text-[14px] font-semibold text-primary-500 no-underline transition-colors hover:text-primary-600"
        >
          {action}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden
          >
            <path
              d="M4 10h12M12 5l5 5-5 5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      )}
    </div>
  );
}

export default function AccountDashboardPage() {
  const { data: profile } = useGetProfile();
  const { data: addresses } = useAddresses();
  const { data: orders } = useMyOrders({
    limit: 100,
    sort_by: "createdAt",
    sort_order: "DESC",
  });
  const { data: payments } = useMyPayments({ limit: 2 });
  const t = useTranslations("account");
  const tCommon = useTranslations("common");
  const tDeals = useTranslations("deals");

  const defaultAddress = addresses?.find((a) => a.isDefault) ?? addresses?.[0];

  const totalOrders = orders?.total ?? 0;
  const pendingOrders =
    orders?.data.filter((o) => isOrderInProgress(o.status)).length ?? 0;
  const completedOrders =
    orders?.data.filter((o) => isOrderCompleted(o.status)).length ?? 0;

  const recentOrders = orders?.data.slice(0, 7) ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Container className="py-6 pb-20">
        <PageBreadcrumb
          items={[
            { label: tCommon("home"), href: "/" },
            { label: t("breadcrumb") },
          ]}
        />

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8 xl:gap-18">
          <DashboardSidebar />

          {/* Main content */}
          <div className="flex min-w-0 flex-1 flex-col gap-6">
            {/* Welcome heading */}
            <div>
              <h1 className="text-[24px] leading-7 font-semibold text-gray-900">
                {t("hello", {
                  name: profile?.name?.split(" ")[0] ?? t("there"),
                })}
              </h1>
              <p className="mt-2 max-w-105.75 text-[14px] leading-5 text-gray-600">
                {t("intro")}
              </p>
            </div>

            {/* Top row: Account Info + Billing Address + Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_208px]">
              {/* Account Info */}
              <div className="min-w-0 rounded-[4px] border border-gray-100 bg-white">
                <SectionHeading title={t("accountInfo")} />
                <div className="flex flex-col gap-5 px-6 pt-5.5 pb-6">
                  <div className="flex items-center gap-4">
                    <Image
                      src={imgUserAvatar}
                      alt={profile?.name ?? t("avatarAlt")}
                      width={48}
                      height={48}
                      className="size-12 flex-none rounded-full object-cover"
                    />
                    <div>
                      <p className="text-[16px] leading-6 font-semibold text-gray-900">
                        {profile?.name ?? "-"}
                      </p>
                      <p className="text-[14px] leading-5 text-gray-600">
                        {defaultAddress
                          ? `${defaultAddress.city}, ${defaultAddress.country}`
                          : t("noAddressShort")}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 text-[14px] leading-5">
                    <div className="wrap-anywhere">
                      <span className="text-gray-900">{t("email")}</span>
                      <span className="text-gray-600">
                        {" "}
                        {profile?.email ?? "-"}
                      </span>
                    </div>
                    {defaultAddress && (
                      <div className="wrap-anywhere">
                        <span className="text-gray-900">{t("phone")}</span>
                        <span className="text-gray-600">
                          {" "}
                          {defaultAddress.phone}
                        </span>
                      </div>
                    )}
                  </div>
                  <Link
                    href="/account/settings"
                    className="flex h-12 items-center self-start rounded-[2px] border-2 border-secondary-100 px-6 text-[14px] font-bold tracking-[0.012em] text-secondary-500 uppercase no-underline transition-colors hover:bg-secondary-50"
                  >
                    {t("editAccount")}
                  </Link>
                </div>
              </div>

              {/* Billing Address */}
              <div className="min-w-0 rounded-[4px] border border-gray-100 bg-white">
                <SectionHeading title={t("billingAddress")} />
                <div className="flex flex-col gap-5 px-6 pt-[22px] pb-6">
                  {defaultAddress ? (
                    <div className="flex flex-col gap-2 text-[14px] leading-5">
                      <p className="font-medium text-gray-900">
                        {defaultAddress.fullName}
                      </p>
                      <p className="text-gray-600">
                        {defaultAddress.addressLine1}
                        {defaultAddress.addressLine2
                          ? `, ${defaultAddress.addressLine2}`
                          : ""}
                        , {defaultAddress.city}, {defaultAddress.province},{" "}
                        {defaultAddress.country}
                      </p>
                      <div className="wrap-anywhere">
                        <span className="text-gray-900">
                          {t("phoneNumber")}
                        </span>
                        <span className="text-gray-600">
                          {" "}
                          {defaultAddress.phone}
                        </span>
                      </div>
                      <div className="wrap-anywhere">
                        <span className="text-gray-900">{t("email")}</span>
                        <span className="text-gray-600">
                          {" "}
                          {profile?.email ?? "-"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[14px] leading-5 text-gray-600">
                      {t("noAddress")}
                    </p>
                  )}
                  <Link
                    href="/account/address"
                    className="flex h-12 items-center self-start rounded-[2px] border-2 border-secondary-100 px-6 text-[14px] font-bold tracking-[0.012em] text-secondary-500 uppercase no-underline transition-colors hover:bg-secondary-50"
                  >
                    {t("editAddress")}
                  </Link>
                </div>
              </div>

              {/* Stats */}
              <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3 lg:gap-6 xl:col-span-1 xl:grid-cols-1">
                <div className="flex items-center gap-4 rounded-[4px] bg-secondary-50 p-4">
                  <div className="flex-none rounded-[2px] bg-white p-3">
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 32 32"
                      fill="none"
                      aria-hidden
                    >
                      <path
                        d="M16 4L28 10v12L16 28 4 22V10L16 4z"
                        fill="#2DA5F3"
                        opacity="0.2"
                      />
                      <path
                        d="M16 4L28 10v12L16 28 4 22V10L16 4z"
                        stroke="#2DA5F3"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M16 28V16M4 10l12 6 12-6"
                        stroke="#2DA5F3"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[20px] leading-7 font-semibold text-gray-900">
                      {String(totalOrders).padStart(2, "0")}
                    </p>
                    <p className="text-[14px] leading-5 text-gray-700">
                      {t("totalOrders")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 rounded-[4px] bg-primary-50 p-4">
                  <div className="flex-none rounded-[2px] bg-white p-3">
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 32 32"
                      fill="none"
                      aria-hidden
                    >
                      <rect
                        x="8"
                        y="6"
                        width="16"
                        height="20"
                        rx="1"
                        fill="#FA8232"
                        opacity="0.2"
                      />
                      <rect
                        x="8"
                        y="6"
                        width="16"
                        height="20"
                        rx="1"
                        stroke="#FA8232"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M12 13h8M12 17h6M12 21h4"
                        stroke="#FA8232"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[20px] leading-7 font-semibold text-gray-900">
                      {String(pendingOrders).padStart(2, "0")}
                    </p>
                    <p className="text-[14px] leading-5 text-gray-700">
                      {t("pendingOrders")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 rounded-[4px] bg-success-50 p-4">
                  <div className="flex-none rounded-[2px] bg-white p-3">
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 32 32"
                      fill="none"
                      aria-hidden
                    >
                      <path
                        d="M6 10l10 10 10-10"
                        fill="#2DB224"
                        opacity="0.2"
                      />
                      <path
                        d="M6 10l10 10 10-10"
                        stroke="#2DB224"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[20px] leading-7 font-semibold text-gray-900">
                      {String(completedOrders).padStart(2, "0")}
                    </p>
                    <p className="text-[14px] leading-5 text-gray-700">
                      {t("completedOrders")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Option */}
            <div className="rounded-[4px] border border-gray-100 bg-white">
              <SectionHeading
                title={t("paymentOption")}
                action={t("viewAll")}
                actionHref="/account/payment-method"
              />
              <div className="p-4 sm:p-6">
                {payments && payments.data.length > 0 ? (
                  <PaymentCards payments={payments.data} />
                ) : (
                  <p className="text-[14px] text-gray-600">{t("noPayments")}</p>
                )}
              </div>
            </div>

            {/* Recent Orders */}
            <div className="rounded-[4px] border border-gray-100 bg-white">
              <SectionHeading
                title={t("recentOrder")}
                action={t("viewAll")}
                actionHref="/account/orders"
              />
              <OrdersTable orders={recentOrders} emptyText={t("noOrders")} />
            </div>

            {/* Browsing History */}
            <div className="rounded-[4px] border border-gray-100 bg-white">
              <SectionHeading
                title={t("browsingHistory")}
                action={t("viewAll")}
                actionHref="/account/history"
              />
              <div className="grid grid-cols-2 gap-y-6 divide-gray-100 px-3 pt-5 pb-3 sm:grid-cols-4 sm:divide-x">
                {BROWSING_PRODUCTS.map((product, i) => (
                  <div key={i} className="flex flex-col gap-3 px-3">
                    <div className="relative h-43">
                      <Image
                        src={product.img}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-contain"
                      />
                      {product.badge && (
                        <span
                          className={`absolute top-3 left-3 ${product.badge.color} rounded-[2px] px-[10px] py-[5px] text-[12px] font-semibold text-white`}
                        >
                          {tDeals(`badge.${product.badge.key}`)}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <StarRating rating={product.rating} />
                      <span className="text-[12px] text-gray-500">
                        ({product.reviews})
                      </span>
                    </div>
                    <p className="line-clamp-2 text-[14px] leading-5 text-gray-900">
                      {product.name}
                    </p>
                    <p className="text-[14px] font-semibold text-secondary-500">
                      {product.price}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
