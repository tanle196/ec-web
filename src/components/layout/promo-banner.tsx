"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { PromoStripBanner } from "@/components/banners/promo-strip-banner";
import { useBanners } from "@/queries/banners";
import { useTranslations } from "next-intl";

export function PromoBanner() {
  const [dismissed, setDismissed] = useState(false);
  const t = useTranslations("promoBanner");
  const { data: banners, isPending } = useBanners("promo_strip");
  if (dismissed) return null;

  // Reserve the strip's height while loading so the header doesn't jump.
  if (isPending) return <div className="h-20 bg-gray-900" aria-hidden />;

  const banner = banners?.[0];
  if (!banner) return null;

  return (
    <div className="relative flex items-center bg-gray-900">
      <PromoStripBanner banner={banner} />
      <button
        onClick={() => setDismissed(true)}
        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-sm bg-gray-800 p-2 transition-colors hover:bg-gray-700"
        aria-label={t("close")}
      >
        <X size={16} className="text-white" />
      </button>
    </div>
  );
}
