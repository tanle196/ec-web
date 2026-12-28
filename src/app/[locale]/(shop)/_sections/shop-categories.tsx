import { ChevronLeft, ChevronRight } from "lucide-react";
import { Container } from "@/components/commons/container";
import { useTranslations } from "next-intl";

/* ── Figma assets (expire 7 days) ─────────────────────────────────── */
const IMG_COMPUTER =
  "https://www.figma.com/api/mcp/asset/25be074f-e0ee-4718-a5fc-a39c7c61ef11";
const IMG_SMARTPHONE =
  "https://www.figma.com/api/mcp/asset/45079f7b-d6f4-4046-9440-75fe764b85b6";
const IMG_HEADPHONES =
  "https://www.figma.com/api/mcp/asset/b4d99b30-8b0b-4b26-85cd-7d0aeb3faad4";
const IMG_ACCESSORIES =
  "https://www.figma.com/api/mcp/asset/b1f4b809-00fe-4c60-9265-eb5e84a5a0ef";
const IMG_CAMERA =
  "https://www.figma.com/api/mcp/asset/1eb4956e-98eb-4d91-8eaa-3c204b29d3c6";
const IMG_TV =
  "https://www.figma.com/api/mcp/asset/bf8c4236-dc01-4903-9328-200bd0a7571d";

const CATEGORIES = [
  {
    name: "computer",
    img: IMG_COMPUTER,
    href: "/categories/computer",
  },
  { name: "smartphone", img: IMG_SMARTPHONE, href: "/categories/smartphone" },
  { name: "headphones", img: IMG_HEADPHONES, href: "/categories/headphones" },
  {
    name: "accessories",
    img: IMG_ACCESSORIES,
    href: "/categories/accessories",
  },
  { name: "camera", img: IMG_CAMERA, href: "/categories/camera" },
  { name: "tv", img: IMG_TV, href: "/categories/tv" },
] as const;

export function ShopCategories() {
  const t = useTranslations("home.shopCategories");
  return (
    <section className="bg-white py-18">
      <Container>
        <h2 className="mb-10 text-center text-heading-1 font-semibold text-gray-900">
          {t("title")}
        </h2>

        <div className="relative">
          {/* Left arrow */}
          <button
            aria-label={t("previous")}
            className="absolute top-1/2 -left-6 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-primary-500 transition-colors hover:bg-primary-600"
          >
            <ChevronLeft size={24} className="text-white" aria-hidden />
          </button>

          {/* Categories row */}
          <div className="grid grid-cols-6 gap-[18px]">
            {CATEGORIES.map(({ name, img, href }) => (
              <a
                key={name}
                href={href}
                className="flex flex-col items-center justify-center gap-4 rounded-sm border border-gray-100 bg-white px-3 py-6 no-underline transition-shadow hover:shadow-card-md"
              >
                <div className="relative h-[148px] w-[148px] shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img}
                    alt={t(`items.${name}`)}
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                </div>
                <span className="text-center text-body-md leading-6 font-medium text-gray-900">
                  {t(`items.${name}`)}
                </span>
              </a>
            ))}
          </div>

          {/* Right arrow */}
          <button
            aria-label={t("next")}
            className="absolute top-1/2 -right-6 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-primary-500 transition-colors hover:bg-primary-600"
          >
            <ChevronRight size={24} className="text-white" aria-hidden />
          </button>
        </div>
      </Container>
    </section>
  );
}
