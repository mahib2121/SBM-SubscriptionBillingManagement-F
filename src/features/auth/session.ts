import { useMerchantStore } from "@/stores/merchant-store";

import type { Me, Membership } from "./types";

/**
 * Choose the active membership: the saved merchant if it is still in the list, otherwise the first.
 * Writes the choice to the merchant store. Returns null when the user has no memberships.
 */
export function selectMembership(me: Me, preferredMerchantId?: string | null): Membership | null {
  const active = me.memberships.filter((m) => m.merchant.isActive !== false);
  const list = active.length ? active : me.memberships;
  if (!list.length) return null;

  const store = useMerchantStore.getState();
  const wanted = preferredMerchantId ?? store.merchantId;
  const chosen = list.find((m) => m.merchant.id === wanted) ?? list[0];

  if (store.merchantId !== chosen.merchant.id || store.role !== chosen.role) {
    store.setMerchant(chosen.merchant.id, chosen.role);
  }
  return chosen;
}

/** Only allow same-origin relative paths as `?next=` targets. */
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
