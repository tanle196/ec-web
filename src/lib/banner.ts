import type { Banner } from "@/queries/banners";

// Nullable columns are typed as `object` by the generator but arrive as
// string | null over the wire.
export const bannerText = (v: unknown): string | null =>
  typeof v === "string" && v.trim() !== "" ? v : null;

export type BannerTarget =
  | { kind: "internal"; href: string }
  | { kind: "external"; href: string }
  | { kind: "none" };

export function resolveBannerTarget(banner: Banner): BannerTarget {
  const value = bannerText(banner.linkValue)?.trim();
  if (!value) return { kind: "none" };

  switch (banner.linkType) {
    case "url":
      return /^https?:\/\//i.test(value)
        ? { kind: "external", href: value }
        : {
            kind: "internal",
            href: value.startsWith("/") ? value : `/${value}`,
          };
    case "product":
      return {
        kind: "internal",
        href: `/products/${encodeURIComponent(value)}`,
      };
    case "category":
      return {
        kind: "internal",
        href: `/categories/${encodeURIComponent(value)}`,
      };
    case "discount":
      // No discount landing page yet: send shoppers to the cart, where the
      // code is applied. The code itself is shown on the banner.
      return { kind: "internal", href: "/cart" };
  }
}

export const bannerDiscountCode = (banner: Banner): string | null =>
  banner.linkType === "discount" ? bannerText(banner.linkValue) : null;
