import { api, cleanParams, unwrap, unwrapList } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

import type { AnalyticsSummary, ChurnSeries, MrrSeries, RenewalParams, SeriesParams, UpcomingRenewal } from "./types";

export const analyticsApi = {
  summary: (currency?: string) =>
    unwrap(api.get<ApiResponse<AnalyticsSummary>>("/analytics/summary", { params: cleanParams({ currency }) })),
  mrr: (p: SeriesParams) => unwrap(api.get<ApiResponse<MrrSeries>>("/analytics/mrr", { params: cleanParams(p) })),
  churn: (p: SeriesParams) => unwrap(api.get<ApiResponse<ChurnSeries>>("/analytics/churn", { params: cleanParams(p) })),
  /** The API documents no `currency` filter here; rows carry their own currency. */
  renewals: (p: RenewalParams) =>
    unwrapList(api.get<ApiResponse<UpcomingRenewal[]>>("/analytics/renewals", { params: cleanParams(p) })),
  /**
   * Currencies the merchant bills in. There is no dedicated endpoint, so read them from the plans
   * (every subscription copies its plan's currency).
   */
  currencies: async (): Promise<string[]> => {
    const res = await unwrapList(api.get<ApiResponse<{ currency: string }[]>>("/plans", { params: { limit: 100 } }));
    return Array.from(new Set(res.data.map((p) => p.currency?.toUpperCase()).filter(Boolean))).sort();
  },
};
