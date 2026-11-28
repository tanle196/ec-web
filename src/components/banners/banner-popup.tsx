"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { bannerText } from "@/lib/banner";
import { useBanners } from "@/queries/banners";
import { BannerCaption } from "./banner-caption";
import { BannerLink } from "./banner-link";
import { BannerPicture } from "./banner-picture";

const STORAGE_KEY = "dismissed-popup-banners";

const readDismissed = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
};

const rememberDismissed = (id: string) => {
  try {
    const ids = new Set(readDismissed()).add(id);
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // Storage unavailable (private mode): the popup just shows again.
  }
};

/**
 * Shows the first active `popup` banner once per browser session.
 * Dismissal is remembered per banner, so a new campaign still appears.
 */
export function BannerPopup() {
  const { data: banners } = useBanners("popup");
  const [closedId, setClosedId] = useState<string | null>(null);

  const banner = banners?.find((b) => !readDismissed().includes(b.id));
  if (!banner || banner.id === closedId) return null;

  const close = () => {
    rememberDismissed(banner.id);
    setClosedId(banner.id);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-lg">
        <DialogTitle className="sr-only">{banner.title}</DialogTitle>
        <BannerLink
          banner={banner}
          onNavigate={close}
          className="group relative block aspect-[4/5] w-full no-underline sm:aspect-square"
        >
          <BannerPicture banner={banner} eager />
          {(bannerText(banner.subtitle) || bannerText(banner.linkValue)) && (
            <BannerCaption banner={banner} />
          )}
        </BannerLink>
      </DialogContent>
    </Dialog>
  );
}
