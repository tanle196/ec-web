import { create } from "zustand";
import { queryClient } from "@/lib/query/client";
import { useBrowsingHistoryStore } from "@/stores/browsing-history-store";

export interface User {
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
}

interface AuthStore {
  user: User | null;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  logout: () => {
    set({ user: null });
    queryClient.clear();
    // The next person on this device should not see what was viewed.
    useBrowsingHistoryStore.getState().clearHistory();
  },
}));
