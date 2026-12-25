"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";

import { activityApi } from "./api";
import type { ActivityFilters } from "./types";

export const activityKeys = {
  all: (m: MerchantKey) => mk(m, "activity"),
  list: (m: MerchantKey, f: ActivityFilters) => mk(m, "activity", "list", f),
};

/** GET /activity (OWNER, ADMIN). Phase E: may 404 until the backend ships it. */
export function useActivity(filters: ActivityFilters) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: activityKeys.list(m, filters),
    queryFn: () => activityApi.list(filters),
    enabled: !!m,
    placeholderData: keepPreviousData,
  });
}
