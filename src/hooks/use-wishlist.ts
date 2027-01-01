"use client";

import { useAuth } from "@/hooks/use-auth";
import { useSaveToWishlist, useWishlistProductIds } from "@/queries/wishlist";
import { useWishlistStore } from "@/stores/wishlist-store";

/**
 * The customer's wishlist: kept in their account when signed in, and in this
 * browser until then. Signing in moves the browser's list to the account.
 */
export function useWishlist() {
  const { isLoggedIn } = useAuth();
  const guestIds = useWishlistStore((s) => s.productIds);
  const toggleGuest = useWishlistStore((s) => s.toggleProduct);
  const account = useWishlistProductIds({ enabled: isLoggedIn });
  const save = useSaveToWishlist();

  const productIds = isLoggedIn ? (account.data ?? []) : guestIds;
  const isSaved = (productId: string) => productIds.includes(productId);

  return {
    productIds,
    isLoading: isLoggedIn && account.isLoading,
    isError: isLoggedIn && account.isError,
    isSaved,
    toggle: (productId: string) => {
      if (isLoggedIn) save.mutate({ productId, saved: !isSaved(productId) });
      else toggleGuest(productId);
    },
  };
}
