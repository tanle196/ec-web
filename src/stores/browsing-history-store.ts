import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_ITEMS = 60;

export interface ViewedItem {
  productId: string;
  /** Last time the product page was opened, in epoch milliseconds. */
  viewedAt: number;
}

interface BrowsingHistoryStore {
  /** Most recent first, one entry per product. */
  items: ViewedItem[];
  /** While false, product pages are not added to the history. */
  enabled: boolean;
  recordView: (productId: string) => void;
  setEnabled: (enabled: boolean) => void;
  clearHistory: () => void;
}

/** Kept in this browser only: the API has no browsing history. */
export const useBrowsingHistoryStore = create<BrowsingHistoryStore>()(
  persist(
    (set) => ({
      items: [],
      enabled: true,
      recordView: (productId) =>
        set((state) => {
          if (!state.enabled) return state;
          const others = state.items.filter((i) => i.productId !== productId);
          return {
            items: [{ productId, viewedAt: Date.now() }, ...others].slice(
              0,
              MAX_ITEMS,
            ),
          };
        }),
      setEnabled: (enabled) => set({ enabled }),
      clearHistory: () => set({ items: [] }),
    }),
    { name: "browsing-history" },
  ),
);
