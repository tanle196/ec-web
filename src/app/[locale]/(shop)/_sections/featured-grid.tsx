import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/commons/container";
import { useTranslations } from "next-intl";

/* ── Figma assets (expire 7 days) ─────────────────────────────────── */
const IMG_BANNER =
  "https://www.figma.com/api/mcp/asset/d533b723-a754-46dd-a876-a0eef015971b";
const IMG_TOZO =
  "https://www.figma.com/api/mcp/asset/f258da0a-a275-4d3d-893e-1d7f8a04f3b1";
const IMG_SAMSUNG =
  "https://www.figma.com/api/mcp/asset/14c365f4-cc55-45a3-b098-6140c5cdbb57";
const IMG_HDMI =
  "https://www.figma.com/api/mcp/asset/24d53fbd-cc48-4643-b28c-fab3a7f00e8d";
const IMG_WASHER =
  "https://www.figma.com/api/mcp/asset/f169cef0-9acb-4618-bfc1-2ef82fb6fa09";
const IMG_HEADSET =
  "https://www.figma.com/api/mcp/asset/992ebb0d-3654-4646-88a3-111d9712a388";
const IMG_TRIPOD =
  "https://www.figma.com/api/mcp/asset/e4d14ecd-c176-46f9-bf56-ef28cc2ebc38";
const IMG_DELL =
  "https://www.figma.com/api/mcp/asset/8d48eb8e-7673-479e-8420-cca07cc62f67";
const IMG_TV =
  "https://www.figma.com/api/mcp/asset/900d28d3-d754-499d-bb43-b95f041d5c41";

/* ── Types ─────────────────────────────────────────────────────────── */
type Badge =
  | { key: "hot" | "bestDeals" | "sale"; cls: string; percent?: never }
  | { key: "percentOff"; percent: number; cls: string }
  | null;
interface GridProduct {
  img: string;
  name: string;
  price: string;
  was?: string;
  badge: Badge;
  stars: number;
  reviews: string;
}

/* ── Data ──────────────────────────────────────────────────────────── */
const PRODUCTS: GridProduct[] = [
  {
    img: IMG_TOZO,
    name: "TOZO T6 True Wireless Earbuds Bluetooth Headphon…",
    price: "$70",
    badge: { key: "hot", cls: "bg-danger-500 text-white" },
    stars: 5,
    reviews: "(738)",
  },
  {
    img: IMG_SAMSUNG,
    name: "Samsung Electronics Samsung Galaxy S21 5G",
    price: "$2,300",
    badge: null,
    stars: 5,
    reviews: "(536)",
  },
  {
    img: IMG_HDMI,
    name: "Amazon Basics High-Speed HDMI Cable (18 Gbps, 4K…",
    price: "$360",
    badge: { key: "bestDeals", cls: "bg-secondary-500 text-white" },
    stars: 5,
    reviews: "(423)",
  },
  {
    img: IMG_WASHER,
    name: "Portable Washing Machine, 11lbs capacity Model 18NMF…",
    price: "$80",
    badge: null,
    stars: 4,
    reviews: "(816)",
  },
  {
    img: IMG_HEADSET,
    name: "Wired Over-Ear Gaming Headphones with USB",
    price: "$1,500",
    badge: null,
    stars: 5,
    reviews: "(647)",
  },
  {
    img: IMG_TRIPOD,
    name: "Polaroid 57-Inch Photo/Video Tripod with Deluxe Tripod Ca…",
    price: "$1,200",
    was: "$1600",
    badge: {
      key: "percentOff",
      percent: 25,
      cls: "bg-warning-300 text-gray-900",
    },
    stars: 4,
    reviews: "(877)",
  },
  {
    img: IMG_DELL,
    name: "Dell Optiplex 7000x7480 All-in-One Computer Monitor",
    price: "$250",
    badge: null,
    stars: 5,
    reviews: "(426)",
  },
  {
    img: IMG_TV,
    name: "4K UHD LED Smart TV with Chromecast Built-in",
    price: "$220",
    badge: { key: "sale", cls: "bg-success-500 text-white" },
    stars: 5,
    reviews: "(583)",
  },
];

const TABS = ["all", "smartPhone", "laptop", "headphone", "tv"] as const;

/* ── Star row ─────────────────────────────────────────────────────── */
function Stars({ filled, count }: { filled: number; count: string }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          aria-hidden
          fill={i < filled ? "#EFD33D" : "#E4E7E9"}
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
      <span className="ml-0.5 text-body-xs text-gray-500">{count}</span>
    </div>
  );
}

/* ── Product card (234×320) ──────────────────────────────────────── */
function ProductCard({ product }: { product: GridProduct }) {
  const t = useTranslations("deals");
  return (
    <div className="group flex flex-col overflow-hidden rounded-sm border border-gray-100 bg-white">
      <div className="relative h-[172px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.img}
          alt={product.name}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {product.badge && (
          <span
            className={`absolute top-2.5 left-2.5 rounded-sm px-2.5 py-[5px] text-body-xs font-semibold ${product.badge.cls}`}
          >
            {t(`badge.${product.badge.key}`, {
              percent: product.badge.percent ?? 0,
            })}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Stars filled={product.stars} count={product.reviews} />
        <p className="line-clamp-2 text-body-sm leading-5 text-gray-900">
          {product.name}
        </p>
        <div className="flex items-center gap-1">
          {product.was && (
            <span className="text-body-sm text-gray-400 line-through">
              {product.was}
            </span>
          )}
          <span className="text-body-sm font-semibold text-secondary-500">
            {product.price}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Sidebar promotional banner ──────────────────────────────────── */
function SidebarBanner() {
  const t = useTranslations("featured");
  return (
    <div className="relative h-[716px] w-[312px] shrink-0 overflow-hidden rounded-sm bg-warning-300">
      {/* Text content */}
      <div className="absolute top-[32px] right-0 left-0 flex flex-col items-center gap-4 px-8 text-center">
        <div className="flex flex-col gap-2">
          <p className="text-body-sm font-semibold text-danger-600 uppercase">
            {t("bannerEyebrow")}
          </p>
          <p className="text-heading-1 leading-10 font-semibold text-gray-900">
            {t("bannerDiscount", { percent: 32 })}
          </p>
        </div>
        <p className="text-body-md text-gray-700">{t("bannerText")}</p>
        <div className="flex items-center gap-2">
          <span className="text-body-sm font-medium text-gray-900">
            {t("offerEndsIn")}
          </span>
          <span className="rounded-sm bg-white px-3 py-1.5 text-body-sm font-semibold text-gray-900">
            {t("endsOfChristmas")}
          </span>
        </div>
        <Link
          href="/sale"
          className="flex h-14 items-center gap-3 rounded-sm bg-primary-500 px-8 text-body-md font-bold tracking-[0.192px] text-white uppercase no-underline transition-colors hover:bg-primary-600"
        >
          {t("shopNow")} <ArrowRight size={22} strokeWidth={2} aria-hidden />
        </Link>
      </div>
      {/* Product image fills the bottom half */}
      <div className="absolute right-0 bottom-0 left-0 h-[60%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={IMG_BANNER}
          alt=""
          className="h-full w-full object-cover"
          aria-hidden
        />
      </div>
    </div>
  );
}

/* ── Section ──────────────────────────────────────────────────────── */
export function FeaturedGrid() {
  const t = useTranslations("featured");
  return (
    <section className="bg-white py-18">
      <Container>
        <div className="flex gap-6">
          <SidebarBanner />

          <div className="flex flex-1 flex-col gap-6">
            {/* Heading + tabs */}
            <div className="flex items-center justify-between">
              <h2 className="text-heading-3 font-semibold text-gray-900">
                {t("title")}
              </h2>
              <div className="flex items-center gap-4">
                {/* Tabs */}
                <div className="flex">
                  {TABS.map((tab, i) => (
                    <button
                      key={tab}
                      className={`px-2 py-2 text-body-sm whitespace-nowrap transition-colors ${
                        i === 0
                          ? "border-b-2 border-primary-500 font-semibold text-gray-900"
                          : "font-normal text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      {t(`tabs.${tab}`)}
                    </button>
                  ))}
                </div>
                <Link
                  href="/products"
                  className="flex items-center gap-2 text-body-sm font-semibold whitespace-nowrap text-primary-500"
                >
                  {t("browseAll")}{" "}
                  <ArrowRight size={18} strokeWidth={2} aria-hidden />
                </Link>
              </div>
            </div>

            {/* 4×2 product grid */}
            <div className="grid grid-cols-4 gap-4">
              {PRODUCTS.map((p) => (
                <ProductCard key={p.name} product={p} />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
