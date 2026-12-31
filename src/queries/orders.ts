import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cartsControllerRemoveItem,
  ordersControllerCreate,
  ordersControllerFindMine,
  ordersControllerFindMineOne,
  ordersControllerCheckout,
  ordersControllerCancel,
  ordersControllerGetHistory,
} from "@/api/main";
import type {
  CartItemResponseDto,
  CheckoutDto,
  OrdersControllerFindMineData,
} from "@/api/main";
import { mainService } from "@/lib/api/client";
import { cartKeys } from "./cart";

export const orderKeys = {
  all: ["orders"] as const,
  mine: (params?: OrdersControllerFindMineData["query"]) =>
    [...orderKeys.all, "mine", params] as const,
  detail: (id: string) => [...orderKeys.all, "detail", id] as const,
  history: (id: string) => [...orderKeys.all, "history", id] as const,
};

export function useMyOrders(params?: OrdersControllerFindMineData["query"]) {
  return useQuery({
    queryKey: orderKeys.mine(params),
    queryFn: () =>
      mainService.request(ordersControllerFindMine)({ query: params }),
  });
}

export function useMyOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () =>
      mainService.request(ordersControllerFindMineOne)({ path: { id } }),
    enabled: !!id,
  });
}

/** Finds one of my orders by its full number; null when there is none. */
export function useFindMyOrder() {
  return useMutation({
    mutationFn: async (input: string) => {
      const orderNumber = input.trim().replace(/^#/, "").toUpperCase();
      if (!orderNumber) return null;
      // The API matches parts of a number, so check for the exact one
      const { data } = await mainService.request(ordersControllerFindMine)({
        query: { order_number: orderNumber },
      });
      return (
        data.find((o) => o.orderNumber.toUpperCase() === orderNumber) ?? null
      );
    },
  });
}

export function useOrderHistory(id: string) {
  return useQuery({
    queryKey: orderKeys.history(id),
    queryFn: () =>
      mainService.request(ordersControllerGetHistory)({ path: { id } }),
    enabled: !!id,
  });
}

interface CheckoutInput extends CheckoutDto {
  /** Cart items to order; the rest stay in the cart. */
  items: CartItemResponseDto[];
  /** `items` is everything in the cart. */
  isWholeCart: boolean;
}

/** Orders `items` and takes them out of the cart. */
export function useCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ items, isWholeCart, ...body }: CheckoutInput) => {
      // The API empties the cart itself, in the same transaction
      if (isWholeCart) {
        return mainService.request(ordersControllerCheckout)({ body });
      }
      const order = await mainService.request(ordersControllerCreate)({
        body: {
          ...body,
          items: items.map((i) => ({
            variant_id: i.variant_id,
            quantity: i.quantity,
          })),
        },
      });
      // The order is placed by now: failing to remove an item must not look
      // like a failed order, or the customer would order twice.
      await Promise.allSettled(
        items.map((i) =>
          mainService.request(cartsControllerRemoveItem)({
            path: { itemId: i.id },
          }),
        ),
      );
      return order;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: cartKeys.all });
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      mainService.request(ordersControllerCancel)({ path: { id } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
