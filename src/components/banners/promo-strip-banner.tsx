"use client";

import { ArrowRight } from "lucide-react";
import { Container } from "@/components/commons/container";
import { bannerDiscountCode, bannerText } from "@/lib/banner";
import type { Banner } from "@/queries/banners";
import { BannerLink } from "./banner-link";
import { useTranslations } from "next-intl";

/** Slim text strip for the first active `promo_strip` banner. */
export function PromoStripBanner({ banner }: { banner: Banner }) {
  const t = useTranslations("banner");
  const subtitle = bannerText(banner.subtitle);
  const code = bannerDiscountCode(banner);

  return (
    <BannerLink
      banner={banner}
      className="group flex min-h-20 min-w-0 flex-1 items-center no-underline"
    >
      {/* Right padding keeps the text clear of the overlaid close button. */}
      <Container className="flex items-center justify-between gap-4 py-3 max-lg:pr-14">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-body-xl font-semibold text-white">
            {banner.title}
          </span>
          {subtitle && (
            <span className="hidden truncate text-body-sm text-gray-300 sm:block">
              {subtitle}
            </span>
          )}
        </div>
        {code && (
          <span className="hidden rounded-sm bg-warning-300 px-3 py-1.5 font-mono text-body-sm font-semibold text-gray-900 md:inline">
            {code}
          </span>
        )}
        {bannerText(banner.linkValue) && (
          <span className="flex h-12 flex-none items-center gap-2 rounded-sm bg-warning-500 px-5 text-body-sm font-bold tracking-[0.168px] text-gray-900 uppercase transition-colors group-hover:bg-warning-400 sm:px-6">
            <span className="hidden sm:inline">{t("shopNow")}</span>
            <ArrowRight size={18} />
          </span>
        )}
      </Container>
    </BannerLink>
  );
}
