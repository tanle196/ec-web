import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface CouponStore {
  /** Code the customer entered; it may turn out to be invalid. */
  code: string | null;
  setCode: (code: string | null) => void;
}

/** Carries the code from the cart to checkout, for this tab only. */
export const useCouponStore = create<CouponStore>()(
  persist(
    (set) => ({
      code: null,
      setCode: (code) => set({ code }),
    }),
    { name: "coupon", storage: createJSONStorage(() => sessionStorage) },
  ),
);
