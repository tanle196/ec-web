import { useQuery } from "@tanstack/react-query";
import type { CartResponseDto } from "@/api/main";
import type { Client } from "@/api/main/client";
import { mainService } from "@/lib/api/client";
import { useCouponStore } from "@/stores/coupon-store";

export interface CouponDiscount {
  code: string;
  /** Amount taken off the items, in VND. */
  discountAmount: number;
  /** The code waives the shipping fee instead. */
  freeShipping: boolean;
}

interface ValidateBody {
  code: string;
  items: { variant_id: string; quantity: number }[];
}

// The generated SDK predates `items` and `freeShipping`; replace with
// discountsControllerValidate once `npm run gen:api` is run.
const validateDiscount = (options: { client?: Client; body: ValidateBody }) =>
  options.client!.post<{ 200: CouponDiscount }>({
    url: "/discounts/validate",
    body: options.body,
    headers: { "Content-Type": "application/json" },
  });

/** The entered coupon, priced by the API against `cart`. Needs a login. */
export function useCoupon(cart: CartResponseDto | undefined) {
  const code = useCouponStore((s) => s.code);
  const setCode = useCouponStore((s) => s.setCode);
  const items = cart?.items ?? [];

  const query = useQuery({
    queryKey: [
      "coupon",
      code,
      items.map((i) => [i.variant_id, i.quantity, i.variant.price]),
    ],
    queryFn: () =>
      mainService.request(validateDiscount)({
        body: {
          code: code!,
          items: items.map((i) => ({
            variant_id: i.variant_id,
            quantity: i.quantity,
          })),
        },
      }),
    enabled: !!code && items.length > 0,
    // A rejected code stays rejected
    retry: false,
  });

  return {
    code,
    setCode,
    /** Undefined unless the code is valid for this cart. */
    discount: query.isError ? undefined : query.data,
    isLoading: query.isLoading,
    error: query.isError ? query.error : null,
    refetch: query.refetch,
  };
}

export type Coupon = ReturnType<typeof useCoupon>;
