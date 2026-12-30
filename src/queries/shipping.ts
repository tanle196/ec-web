import { useQuery } from "@tanstack/react-query";
import type { AddressResponseDto, CartResponseDto } from "@/api/main";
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
  body: { address_id: string; discountCode?: string };
}) =>
  options.client!.post<{ 200: ShippingQuote }>({
    url: "/shipping/quote",
    body: options.body,
    headers: { "Content-Type": "application/json" },
  });

/** The fee checkout will charge to send the current cart to `address`. */
export function useShippingQuote(
  address: AddressResponseDto | undefined,
  cart: CartResponseDto | undefined,
  options: { enabled: boolean; discountCode?: string },
) {
  return useQuery({
    // The fee depends on the province and on what is in the cart
    queryKey: [
      "shipping-quote",
      address?.id,
      address?.province,
      options.discountCode,
      cart?.items.map((i) => [i.variant_id, i.quantity, i.variant.price]),
    ],
    queryFn: () =>
      mainService.request(quoteShipping)({
        body: { address_id: address!.id, discountCode: options.discountCode },
      }),
    enabled: options.enabled && !!address && !!cart?.items.length,
  });
}
