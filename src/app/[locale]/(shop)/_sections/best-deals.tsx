import { Link } from "@/i18n/navigation";
import { ArrowRight, Heart, ShoppingCart, Eye } from "lucide-react";
import { Container } from "@/components/commons/container";
import { useTranslations } from "next-intl";

/* ── Figma assets (expire 7 days) ─────────────────────────────────── */
const IMG_XBOX =
  "https://www.figma.com/api/mcp/asset/8ad7dc3a-15b0-4e90-a0c4-1c70c97afb2f";
const IMG_SONY_CAM =
  "https://www.figma.com/api/mcp/asset/9e7842ea-56df-4c29-8576-69c0bd2d9e9d";
const IMG_JBL =
  "https://www.figma.com/api/mcp/asset/9fd27f97-fe3c-4a75-84ee-40b6af902e62";
const IMG_TV =
  "https://www.figma.com/api/mcp/asset/c2dd1d81-40a3-4593-b824-9f7d9b8b264e";
const IMG_CARB =
  "https://www.figma.com/api/mcp/asset/55e51f60-0bd8-4c34-ae51-0799a1f36c8d";
const IMG_PHONE =
  "https://www.figma.com/api/mcp/asset/8ea1f04e-32ec-4edf-a831-92e22b34d9a5";
const IMG_WASHER =
  "https://www.figma.com/api/mcp/asset/5fb3c2c7-ff54-4de3-a41d-4635d2a0a90a";
const IMG_BOSE =
  "https://www.figma.com/api/mcp/asset/4d3018bd-b1b1-4224-8e28-57e2af95f1f3";
const IMG_DELL =
  "https://www.figma.com/api/mcp/asset/dfec408f-5d9d-4d5b-80db-6e18cbf923e7";

/* ── Types ─────────────────────────────────────────────────────────── */
type BadgeType =
  | { key: "soldOut" | "hot"; cls: string; percent?: never }
  | { key: "percentOff"; percent: number; cls: string }
  | null;
interface SmallProduct {
  img: string;
  name: string;
  price: string;
  was?: string;
  badge: BadgeType;
}

/* ── Data ──────────────────────────────────────────────────────────── */
const SMALL_PRODUCTS: SmallProduct[] = [
  {
    img: IMG_BOSE,
    name: "Bose Sport Earbuds - Wireless Earphones - Bluetooth In Ear…",
    price: "$2,300",
    badge: { key: "soldOut", cls: "bg-gray-400 text-white" },
  },
  {
    img: IMG_PHONE,
    name: "Simple Mobile 4G LTE Prepaid Smartphone",
    price: "$220",
    badge: null,
  },
  {
    img: IMG_TV,
    name: "4K UHD LED Smart TV with Chromecast Built-in",
    price: "$1,50",
    was: "$865",
    badge: {
      key: "percentOff",
      percent: 19,
      cls: "bg-warning-300 text-gray-900",
    },
  },
  {
    img: IMG_SONY_CAM,
    name: "Sony DSCHX8 High Zoom Point & Shoot Camera",
    price: "$1,200",
    badge: null,
  },
  {
    img: IMG_DELL,
    name: "Dell Optiplex 7000x7480 All-in-One Computer Monitor",
    price: "$299",
    badge: null,
  },
  {
    img: IMG_WASHER,
    name: "Portable Washing Machine, 11lbs capacity Model 18NMFIAM",
    price: "$70",
    was: "$865.99",
    badge: null,
  },
  {
    img: IMG_CARB,
    name: "2-Barrel Carburetor Carb 2100 Engine Increase Horsepower",
    price: "$160",
    badge: { key: "hot", cls: "bg-danger-500 text-white" },
  },
  {
    img: IMG_JBL,
    name: "JBL FLIP 4 - Waterproof Portable Bluetooth Speaker - Black",
    price: "$250",
    was: "$360",
    badge: {
      key: "percentOff",
      percent: 32,
      cls: "bg-warning-300 text-gray-900",
    },
  },
];

/* ── Small product card ────────────────────────────────────────────── */
function SmallCard({ product }: { product: SmallProduct }) {
  const t = useTranslations("deals");
  return (
    <div className="group relative overflow-hidden border border-gray-100 bg-white">
      {/* Image */}
      <div className="relative h-[188px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.img}
          alt={product.name}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-500"
            aria-label={t("addToWishlist")}
          >
            <Heart size={20} className="text-white" />
          </button>
          <button
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white"
            aria-label={t("addToCart")}
          >
            <ShoppingCart size={20} className="text-gray-900" />
          </button>
          <button
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white"
            aria-label={t("quickView")}
          >
            <Eye size={20} className="text-gray-900" />
          </button>
        </div>
        {product.badge && (
          <span
            className={`absolute top-3 left-3 rounded-sm px-2.5 py-[5px] text-body-xs font-semibold ${product.badge.cls}`}
          >
            {t(`badge.${product.badge.key}`, {
              percent: product.badge.percent ?? 0,
            })}
          </span>
        )}
      </div>
      {/* Info */}
      <div className="flex flex-col gap-2 p-4">
        <p className="line-clamp-2 text-body-sm leading-5 text-gray-900">
          {product.name}
        </p>
        <div className="flex items-center gap-1">
          {product.was && (
            <span className="text-body-sm text-gray-300 line-through">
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

/* ── Star row ─────────────────────────────────────────────────────── */
function Stars({ filled = 5, count }: { filled?: number; count: string }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="20"
          height="20"
          viewBox="0 0 24 24"
          aria-hidden
          fill={i < filled ? "#EFD33D" : "#E4E7E9"}
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
      <span className="ml-1 text-body-sm text-gray-500">{count}</span>
    </div>
  );
}

/* ── Large featured card ──────────────────────────────────────────── */
function LargeCard() {
  const t = useTranslations("deals");
  return (
    <div className="relative flex w-[328px] shrink-0 flex-col border border-gray-100 bg-white">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        <span className="rounded-sm bg-warning-300 px-2.5 py-[5px] text-body-xs font-semibold text-gray-900">
          {t("badge.percentOff", { percent: 32 })}
        </span>
        <span className="rounded-sm bg-danger-500 px-2.5 py-[5px] text-body-xs font-semibold text-white">
          {t("badge.hot")}
        </span>
      </div>
      {/* Image */}
      <div className="relative h-[296px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={IMG_XBOX}
          alt="Xbox Series S"
          className="absolute inset-0 h-full w-full object-contain p-4"
        />
      </div>
      {/* Info */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <Stars filled={4} count="(52,677)" />
        <p className="text-body-md leading-6 text-gray-900">
          Xbox Series S - 512GB SSD Console with Wireless Controller - EU
          Version
        </p>
        <div className="flex items-center gap-1">
          <span className="text-body-md text-gray-300 line-through">
            $865.99
          </span>
          <span className="text-body-lg font-semibold text-secondary-500">
            $442.12
          </span>
        </div>
        <p className="text-body-sm leading-5 text-gray-600">
          {t("xboxDescription")}
        </p>
      </div>
      {/* Actions */}
      <div className="flex items-center gap-2 px-4 pb-4">
        <button
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-primary-100"
          aria-label={t("wishlist")}
        >
          <Heart size={20} className="text-primary-500" />
        </button>
        <button className="flex h-12 flex-1 items-center justify-center gap-2 rounded-sm bg-primary-500 text-body-sm font-bold tracking-[0.168px] text-white uppercase transition-colors hover:bg-primary-600">
          <ShoppingCart size={18} aria-hidden />
          {t("addToCartLabel")}
        </button>
        <button
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-primary-100"
          aria-label={t("quickView")}
        >
          <Eye size={20} className="text-primary-500" />
        </button>
      </div>
    </div>
  );
}

/* ── Section ──────────────────────────────────────────────────────── */
export function BestDeals() {
  const t = useTranslations("deals");
  return (
    <section className="bg-white py-18">
      <Container>
        {/* Heading */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h2 className="text-heading-3 font-semibold text-gray-900">
              {t("title")}
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-body-sm text-gray-900">{t("endsIn")}</span>
              <div className="flex items-center gap-1.5 rounded-sm bg-warning-300 px-3 py-1.5 text-body-md font-semibold text-gray-900">
                <span>16d</span>
                <span>:</span>
                <span>21h</span>
                <span>:</span>
                <span>57m</span>
                <span>:</span>
                <span>23s</span>
              </div>
            </div>
          </div>
          <Link
            href="/products"
            className="flex items-center gap-2 text-body-sm font-semibold text-secondary-500"
          >
            {t("browseAll")}{" "}
            <ArrowRight size={18} strokeWidth={2} aria-hidden />
          </Link>
        </div>

        {/* Product layout */}
        <div className="flex gap-4">
          <LargeCard />
          <div className="grid flex-1 grid-cols-4 gap-4">
            {SMALL_PRODUCTS.map((p) => (
              <SmallCard key={p.name} product={p} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
