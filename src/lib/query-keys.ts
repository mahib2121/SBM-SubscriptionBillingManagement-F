import { useMerchantStore } from "@/stores/merchant-store";

/**
 * Query key convention (plan 3.3)
 * --------------------------------
 * Every merchant-scoped key starts with `[merchantId, "<feature>", ...]`, e.g.
 *
 *   mk(merchantId, "invoices", "list", filters)
 *   mk(merchantId, "invoices", "detail", id)
 *
 * Invalidate a whole feature with `mk(merchantId, "invoices")` (prefix match).
 * Feature folders define their own key factories with this helper in their hooks.ts:
 *
 *   export const invoiceKeys = {
 *     all: (m: MerchantKey) => mk(m, "invoices"),
 *     list: (m: MerchantKey, f: InvoiceFilters) => mk(m, "invoices", "list", f),
 *     detail: (m: MerchantKey, id: string) => mk(m, "invoices", "detail", id),
 *   };
 *
 * Keys that are not merchant-scoped (e.g. `["auth", "me"]`) do not use `mk`.
 */
export type MerchantKey = string | null;

export function mk<const P extends readonly unknown[]>(merchantId: MerchantKey, ...parts: P) {
  return [merchantId, ...parts] as const;
}

/** Non-merchant keys. */
export const authKeys = {
  me: ["auth", "me"] as const,
};

/** Current merchant id, for building query keys inside hooks. */
export function useMerchantKey(): MerchantKey {
  return useMerchantStore((s) => s.merchantId);
}

/** Non-hook version, for use in mutation callbacks. */
export function getMerchantKey(): MerchantKey {
  return useMerchantStore.getState().merchantId;
}
