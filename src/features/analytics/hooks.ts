"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";

import { analyticsApi } from "./api";
import type { RenewalParams, SeriesParams } from "./types";

/** Every key sits under `[merchantId, "analytics"]` so a simulation run can invalidate them all. */
export const analyticsKeys = {
  all: (m: MerchantKey) => mk(m, "analytics"),
  summary: (m: MerchantKey, currency?: string) => mk(m, "analytics", "summary", { currency }),
  mrr: (m: MerchantKey, p: SeriesParams) => mk(m, "analytics", "mrr", p),
  churn: (m: MerchantKey, p: SeriesParams) => mk(m, "analytics", "churn", p),
  renewals: (m: MerchantKey, p: RenewalParams) => mk(m, "analytics", "renewals", p),
  currencies: (m: MerchantKey) => mk(m, "analytics", "currencies"),
};

export function useAnalyticsSummary(currency?: string) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: analyticsKeys.summary(m, currency),
    queryFn: () => analyticsApi.summary(currency),
    enabled: !!m,
    placeholderData: keepPreviousData,
  });
}

export function useMrrSeries(params: SeriesParams) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: analyticsKeys.mrr(m, params),
    queryFn: () => analyticsApi.mrr(params),
    enabled: !!m,
    placeholderData: keepPreviousData,
  });
}

export function useChurnSeries(params: SeriesParams) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: analyticsKeys.churn(m, params),
    queryFn: () => analyticsApi.churn(params),
    enabled: !!m,
    placeholderData: keepPreviousData,
  });
}

export function useUpcomingRenewals(params: RenewalParams) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: analyticsKeys.renewals(m, params),
    queryFn: () => analyticsApi.renewals(params),
    enabled: !!m,
    placeholderData: keepPreviousData,
  });
}

/** Distinct plan currencies; drives the dashboard's currency picker. */
export function useBillingCurrencies() {
  const m = useMerchantKey();
  return useQuery({
    queryKey: analyticsKeys.currencies(m),
    queryFn: analyticsApi.currencies,
    enabled: !!m,
    staleTime: 5 * 60_000,
  });
}
