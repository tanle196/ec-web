import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  wishlistsControllerAddProduct,
  wishlistsControllerGetWishlist,
  wishlistsControllerRemoveProduct,
} from "@/api/main";
import { mainService } from "@/lib/api/client";

export const wishlistKeys = {
  all: ["wishlist"] as const,
};

/** Changes share a scope so they reach the API one at a time, in click order. */
const SAVE_KEY = ["wishlist", "save"] as const;

/** Ids of the products in the signed-in customer's wishlist, newest first. */
export function useWishlistProductIds(options: { enabled: boolean }) {
  return useQuery({
    queryKey: wishlistKeys.all,
    queryFn: async () => {
      const wishlist = await mainService.request(
        wishlistsControllerGetWishlist,
      )({});
      return wishlist.items.map((i) => i.product_id);
    },
    enabled: options.enabled,
  });
}

/** Adds a product to the wishlist (`saved: true`) or takes it out. */
export function useSaveToWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: SAVE_KEY,
    scope: { id: "wishlist-save" },
    mutationFn: ({
      productId,
      saved,
    }: {
      productId: string;
      saved: boolean;
    }) =>
      saved
        ? mainService.request(wishlistsControllerAddProduct)({
            body: { product_id: productId },
          })
        : mainService.request(wishlistsControllerRemoveProduct)({
            path: { productId },
          }),
    // Fill or empty the heart right away
    onMutate: async ({ productId, saved }) => {
      await queryClient.cancelQueries({ queryKey: wishlistKeys.all });
      queryClient.setQueryData<string[]>(wishlistKeys.all, (ids = []) => {
        const others = ids.filter((id) => id !== productId);
        return saved ? [productId, ...others] : others;
      });
    },
    // Sync with the server (also undoes a failed change) after the last one
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: SAVE_KEY }) === 1) {
        return queryClient.invalidateQueries({ queryKey: wishlistKeys.all });
      }
    },
  });
}
