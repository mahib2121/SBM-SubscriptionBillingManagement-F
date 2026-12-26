import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";

import type { MerchantRole } from "@/types/api";

// No-op storage on the server so SSR never touches localStorage.
const noopStorage: StateStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

interface MerchantState {
  /** The merchant sent as `X-Merchant-Id` on every request. */
  merchantId: string | null;
  /** The current user's role in that merchant. */
  role: MerchantRole | null;
  setMerchant: (merchantId: string, role: MerchantRole) => void;
  clear: () => void;
}

export const useMerchantStore = create<MerchantState>()(
  persist(
    (set) => ({
      merchantId: null,
      role: null,
      setMerchant: (merchantId, role) => set({ merchantId, role }),
      clear: () => set({ merchantId: null, role: null }),
    }),
    {
      name: "ledgerly-merchant",
      storage: createJSONStorage(() => (typeof window === "undefined" ? noopStorage : window.localStorage)),
      partialize: (s) => ({ merchantId: s.merchantId, role: s.role }),
    },
  ),
);
