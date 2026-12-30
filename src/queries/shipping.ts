import { useQuery } from "@tanstack/react-query";
import type { AddressResponseDto, CartItemResponseDto } from "@/api/main";
import type { Client } from "@/api/main/client";
import { mainService } from "@/lib/api/client";

export interface ShippingQuote {
  /** Fee the customer pays, in VND. */
  fee: number;
  /** Fee before any free-shipping rule. */
  standardFee: number;
}

// Not in the generated SDK yet; replace with shippingQuoteControllerQuote
// once `npm run gen:api` is run against the current API.
const quoteShipping = (options: {
  client?: Client;
  body: {
    address_id: string;
    items: { variant_id: string; quantity: number }[];
    discountCode?: string;
  };
}) =>
  options.client!.post<{ 200: ShippingQuote }>({
    url: "/shipping/quote",
    body: options.body,
    headers: { "Content-Type": "application/json" },
  });

/** The fee checkout will charge to send `items` to `address`. */
export function useShippingQuote(
  address: AddressResponseDto | undefined,
  items: CartItemResponseDto[],
  options: { enabled: boolean; discountCode?: string },
) {
  return useQuery({
    // The fee depends on the province and on what is ordered
    queryKey: [
      "shipping-quote",
      address?.id,
      address?.province,
      options.discountCode,
      items.map((i) => [i.variant_id, i.quantity, i.variant.price]),
    ],
    queryFn: () =>
      mainService.request(quoteShipping)({
        body: {
          address_id: address!.id,
          items: items.map((i) => ({
            variant_id: i.variant_id,
            quantity: i.quantity,
          })),
          discountCode: options.discountCode,
        },
      }),
    enabled: options.enabled && !!address && items.length > 0,
  });
}
