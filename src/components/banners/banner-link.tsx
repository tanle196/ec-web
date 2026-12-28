"use client";

import { Link } from "@/i18n/navigation";
import { resolveBannerTarget } from "@/lib/banner";
import { trackBannerClick, type Banner } from "@/queries/banners";

type BannerLinkProps = {
  banner: Banner;
  className?: string;
  children: React.ReactNode;
  onNavigate?: () => void;
};

/** Wraps banner content in its link target and records the click. */
export function BannerLink({
  banner,
  className,
  children,
  onNavigate,
}: BannerLinkProps) {
  const target = resolveBannerTarget(banner);
  const handleClick = () => {
    trackBannerClick(banner.id);
    onNavigate?.();
  };

  if (target.kind === "none") {
    return <div className={className}>{children}</div>;
  }

  if (target.kind === "external") {
    return (
      <a
        href={target.href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        onClick={handleClick}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={target.href} className={className} onClick={handleClick}>
      {children}
    </Link>
  );
}
