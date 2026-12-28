"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useBanners } from "@/queries/banners";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { BannerCaption } from "./banner-caption";
import { BannerLink } from "./banner-link";
import { BannerPicture } from "./banner-picture";

const AUTOPLAY_MS = 6000;
const frame =
  "relative h-64 min-w-0 flex-1 overflow-hidden rounded-md bg-gray-50 lg:h-[520px]";

/** Hero slider fed by `hero` banners; renders `fallback` when there are none. */
export function HeroBannerCarousel({
  fallback,
}: {
  fallback: React.ReactNode;
}) {
  const { data: banners, isPending } = useBanners("hero");
  const t = useTranslations("banner");
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

  const onSelect = useCallback((a: NonNullable<CarouselApi>) => {
    setSelected(a.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!api) return;
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  const count = banners?.length ?? 0;
  useEffect(() => {
    if (!api || paused || count < 2) return;
    const timer = setInterval(() => api.scrollNext(), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [api, paused, count]);

  if (isPending) {
    return <div className={cn(frame, "animate-pulse bg-gray-100")} />;
  }
  if (!banners?.length) return <>{fallback}</>;

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: count > 1 }}
      className={frame}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <CarouselContent className="ml-0 h-64 lg:h-[520px]">
        {banners.map((banner, i) => (
          <CarouselItem key={banner.id} className="h-full pl-0">
            <BannerLink
              banner={banner}
              className="group relative block h-full w-full no-underline"
            >
              <BannerPicture banner={banner} eager={i === 0} />
              <BannerCaption banner={banner} size="lg" />
            </BannerLink>
          </CarouselItem>
        ))}
      </CarouselContent>

      {count > 1 && (
        <div
          className="absolute right-8 bottom-8 flex items-center gap-2 lg:right-14"
          role="tablist"
          aria-label={t("slides")}
        >
          {banners.map((banner, i) => (
            <button
              key={banner.id}
              type="button"
              role="tab"
              aria-selected={selected === i}
              aria-label={t("slide", { index: i + 1 })}
              onClick={() => api?.scrollTo(i)}
              className={cn(
                "h-2.5 w-2.5 rounded-full transition-colors",
                selected === i ? "bg-primary-500" : "bg-white/70",
              )}
            />
          ))}
        </div>
      )}
    </Carousel>
  );
}
