import { ArrowRight } from "lucide-react";
import { bannerDiscountCode, bannerText } from "@/lib/banner";
import type { Banner } from "@/queries/banners";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

type BannerCaptionProps = {
  banner: Banner;
  size?: "lg" | "sm";
  className?: string;
};

/** Title / subtitle / CTA laid over a banner image on a dark gradient. */
export function BannerCaption({
  banner,
  size = "sm",
  className,
}: BannerCaptionProps) {
  const t = useTranslations("banner");
  const subtitle = bannerText(banner.subtitle);
  const code = bannerDiscountCode(banner);
  const hasLink = !!bannerText(banner.linkValue);

  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col justify-end gap-3 bg-gradient-to-t from-gray-900/75 via-gray-900/25 to-transparent",
        size === "lg" ? "p-8 lg:p-14" : "p-6 lg:p-8",
        className,
      )}
    >
      <h2
        className={cn(
          "max-w-[520px] leading-tight font-semibold text-white",
          size === "lg" ? "text-[clamp(24px,3.5vw,44px)]" : "text-heading-3",
        )}
      >
        {banner.title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "max-w-[440px] text-gray-100",
            size === "lg" ? "text-body-md lg:text-body-lg" : "text-body-sm",
          )}
        >
          {subtitle}
        </p>
      )}
      {code && (
        <span className="w-fit rounded-sm bg-warning-300 px-3 py-1.5 font-mono text-body-sm font-semibold text-gray-900">
          {t("code", { code })}
        </span>
      )}
      {hasLink && (
        <span
          className={cn(
            "inline-flex w-fit items-center rounded-sm bg-primary-500 font-bold text-white uppercase transition-colors group-hover:bg-primary-600",
            size === "lg"
              ? "h-14 gap-3 px-8 text-body-md tracking-[0.192px]"
              : "h-12 gap-2 px-6 text-body-sm tracking-[0.168px]",
          )}
        >
          {t("shopNow")}
          <ArrowRight
            size={size === "lg" ? 22 : 18}
            strokeWidth={2}
            aria-hidden
          />
        </span>
      )}
    </div>
  );
}
