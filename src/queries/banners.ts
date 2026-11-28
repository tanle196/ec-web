import { useQuery } from "@tanstack/react-query";
import {
  bannersControllerFindActive,
  bannersControllerTrackClick,
  type BannerResponseDto,
} from "@/api/main";
import { mainService } from "@/lib/api/client";

export type Banner = BannerResponseDto;
export type BannerPosition = Banner["position"];

export const bannerKeys = {
  all: ["banners"] as const,
  byPosition: (position: BannerPosition) =>
    [...bannerKeys.all, position] as const,
};

export function useBanners(position: BannerPosition) {
  return useQuery({
    queryKey: bannerKeys.byPosition(position),
    queryFn: () =>
      mainService.request(bannersControllerFindActive)({
        query: { position },
      }),
    staleTime: 5 * 60 * 1000,
  });
}

// Fire-and-forget: a failed click count must never block navigation.
export function trackBannerClick(id: string) {
  mainService
    .requestVoid(bannersControllerTrackClick)({ path: { id } })
    .catch(() => undefined);
}
