"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";
import { DEFAULT_CURRENCY, DEFAULT_TIMEZONE } from "@/lib/format";

import { merchantApi } from "./api";
import type { UpdateMerchantInput } from "./types";

export const merchantKeys = {
  all: (m: MerchantKey) => mk(m, "merchant"),
  detail: (m: MerchantKey) => mk(m, "merchant", "detail"),
};

/** GET /merchant — cached; used everywhere for timezone, currency and isSandbox. */
export function useMerchant() {
  const merchantId = useMerchantKey();
  return useQuery({
    queryKey: merchantKeys.detail(merchantId),
    queryFn: merchantApi.get,
    enabled: !!merchantId,
    staleTime: 5 * 60_000,
  });
}

/** Timezone/currency with safe defaults while the merchant is loading. */
export function useMerchantLocale() {
  const { data } = useMerchant();
  return {
    timezone: data?.timezone || DEFAULT_TIMEZONE,
    currency: data?.defaultCurrency || DEFAULT_CURRENCY,
    isSandbox: data?.isSandbox ?? false,
  };
}

/** PATCH /merchant (OWNER only). Callers handle errors (e.g. via applyFieldErrors). */
export function useUpdateMerchant() {
  const qc = useQueryClient();
  const merchantId = useMerchantKey();
  return useMutation({
    mutationFn: (body: UpdateMerchantInput) => merchantApi.update(body),
    onSuccess: (merchant) => {
      qc.setQueryData(merchantKeys.detail(merchantId), merchant);
      // Name may appear in the merchant switcher (from /auth/me).
      qc.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success("Merchant settings saved");
    },
  });
}
