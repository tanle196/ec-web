import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cartsControllerGetCart,
  cartsControllerAddItem,
  cartsControllerUpdateItem,
  cartsControllerRemoveItem,
  cartsControllerClearCart,
} from "@/api/main";
import type {
  AddCartItemDto,
  CartResponseDto,
  UpdateCartItemDto,
} from "@/api/main";
import { mainService } from "@/lib/api/client";
import { useCartSelectionStore } from "@/stores/cart-selection-store";

export const cartKeys = {
  all: ["cart"] as const,
};

/**
 * Item updates share a scope so they reach the API one at a time, in click
 * order; otherwise a slow earlier request could overwrite a newer quantity.
 */
const UPDATE_ITEM_KEY = ["cart", "update-item"] as const;

export function useCart(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: cartKeys.all,
    queryFn: () => mainService.request(cartsControllerGetCart)({}),
    enabled: options?.enabled,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: AddCartItemDto) =>
      mainService.request(cartsControllerAddItem)({ body }),
    onSuccess: (_cart, { variant_id }) => {
      // Adding an item means wanting it, even if it was unticked before
      useCartSelectionStore.getState().setSelected([variant_id], true);
      return queryClient.invalidateQueries({ queryKey: cartKeys.all });
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: UPDATE_ITEM_KEY,
    scope: { id: "cart-update-item" },
    mutationFn: ({
      itemId,
      body,
    }: {
      itemId: string;
      body: UpdateCartItemDto;
    }) =>
      mainService.request(cartsControllerUpdateItem)({
        path: { itemId },
        body,
      }),
    // Show the new quantity right away, so quick clicks add up
    onMutate: async ({ itemId, body }) => {
      await queryClient.cancelQueries({ queryKey: cartKeys.all });
      queryClient.setQueryData<CartResponseDto>(
        cartKeys.all,
        (cart) =>
          cart && {
            ...cart,
            items: cart.items.map((i) =>
              i.id === itemId ? { ...i, quantity: body.quantity } : i,
            ),
          },
      );
    },
    // Sync with the server (also undoes a failed update), but only after the
    // last queued update: an earlier refetch would bring back old quantities.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: UPDATE_ITEM_KEY }) === 1) {
        return queryClient.invalidateQueries({ queryKey: cartKeys.all });
      }
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) =>
      mainService.request(cartsControllerRemoveItem)({ path: { itemId } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cartKeys.all }),
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => mainService.request(cartsControllerClearCart)({}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cartKeys.all }),
  });
}
