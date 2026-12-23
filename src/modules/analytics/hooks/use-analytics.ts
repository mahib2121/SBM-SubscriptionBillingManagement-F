"use client";

import { useQuery } from "@tanstack/react-query";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import {
  getAnalyticsSummary,
  getChurnTrend,
  getMrrTrend,
} from "@/modules/analytics/services/analytics.api";

export const analyticsKeys = {
  all: (merchantId: string) => ["merchants", merchantId, "analytics"] as const,
  summary: (merchantId: string) =>
    [...analyticsKeys.all(merchantId), "summary"] as const,
  mrr: (merchantId: string) => [...analyticsKeys.all(merchantId), "mrr"] as const,
  churn: (merchantId: string) =>
    [...analyticsKeys.all(merchantId), "churn"] as const,
};

export function useAnalyticsSummary() {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: analyticsKeys.summary(merchantId),
    queryFn: ({ signal }) => getAnalyticsSummary(merchantId, { signal }),
  });
}

export function useMrrTrend() {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: analyticsKeys.mrr(merchantId),
    queryFn: ({ signal }) => getMrrTrend(merchantId, { signal }),
  });
}

export function useChurnTrend() {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: analyticsKeys.churn(merchantId),
    queryFn: ({ signal }) => getChurnTrend(merchantId, { signal }),
  });
}
