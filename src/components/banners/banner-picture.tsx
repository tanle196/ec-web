import { bannerText } from "@/lib/banner";
import type { Banner } from "@/queries/banners";
import { cn } from "@/lib/utils";

type BannerPictureProps = {
  banner: Banner;
  className?: string;
  eager?: boolean;
};

/** Desktop image, swapped for the mobile image below the `md` breakpoint. */
export function BannerPicture({
  banner,
  className,
  eager,
}: BannerPictureProps) {
  const mobile = bannerText(banner.imageMobileUrl);
  return (
    <picture>
      {mobile && <source media="(max-width: 767px)" srcSet={mobile} />}
      <img
        src={banner.imageUrl}
        alt={banner.title}
        loading={eager ? "eager" : "lazy"}
        className={cn("h-full w-full object-cover", className)}
      />
    </picture>
  );
}
