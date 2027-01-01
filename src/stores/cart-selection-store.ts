import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface CartSelectionStore {
  /**
   * Variants left out of the next order. Storing these rather than the chosen
   * ones means that anything added to the cart starts out selected.
   */
  unselected: string[];
  setSelected: (variantIds: string[], selected: boolean) => void;
}

/**
 * Which cart items to buy now, for this tab only. Keyed by variant, so the
 * choice survives login, when the guest cart moves into the account.
 */
export const useCartSelectionStore = create<CartSelectionStore>()(
  persist(
    (set) => ({
      unselected: [],
      setSelected: (variantIds, selected) =>
        set((state) => {
          const others = state.unselected.filter(
            (id) => !variantIds.includes(id),
          );
          return { unselected: selected ? others : [...others, ...variantIds] };
        }),
    }),
    {
      name: "cart-selection",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
