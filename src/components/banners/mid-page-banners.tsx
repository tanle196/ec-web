"use client";

import { useBanners } from "@/queries/banners";
import { cn } from "@/lib/utils";
import { BannerCaption } from "./banner-caption";
import { BannerLink } from "./banner-link";
import { BannerPicture } from "./banner-picture";

/** Up to two `mid_page` banners side by side; `fallback` when there are none. */
export function MidPageBanners({ fallback }: { fallback: React.ReactNode }) {
  const { data: banners, isPending } = useBanners("mid_page");

  if (isPending) {
    return (
      <div className="flex flex-col gap-6 md:flex-row">
        <div className="h-[328px] flex-1 animate-pulse rounded-sm bg-gray-100" />
        <div className="h-[328px] flex-1 animate-pulse rounded-sm bg-gray-100" />
      </div>
    );
  }
  if (!banners?.length) return <>{fallback}</>;

  const shown = banners.slice(0, 2);
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      {shown.map((banner) => (
        <BannerLink
          key={banner.id}
          banner={banner}
          className={cn(
            "group relative block h-[328px] overflow-hidden rounded-sm bg-gray-50 no-underline",
            shown.length > 1 ? "flex-1" : "w-full",
          )}
        >
          <BannerPicture
            banner={banner}
            className="transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <BannerCaption banner={banner} />
        </BannerLink>
      ))}
    </div>
  );
}
