import type { BillingInterval, IsoDateString, Money, SubscriptionStatus } from "@/types/api";

/** GET /analytics/summary (apiendpoint.md → Analytics). */
export interface AnalyticsSummary {
  asOf: IsoDateString;
  currency: string;
  mrr: Money;
  arr: Money;
  activeSubscriptions: number;
  trialing: number;
  pastDue: number;
  paused: number;
  newThisMonth: number;
  canceledThisMonth: number;
  renewalsNext30Days: number;
  overdueInvoices: number;
  overdueAmount: Money;
}

export interface MrrMonth {
  /** "2026-12" in the merchant's timezone */
  month: string;
  mrr: Money;
  activeSubscriptions: number;
}

export interface MrrSeries {
  asOf: IsoDateString;
  currency: string;
  months: MrrMonth[];
}

export interface ChurnMonth {
  month: string;
  startingSubscriptions: number;
  newSubscriptions: number;
  cancellations: number;
  churned: number;
  /** Percentage string with two decimals; null when startingSubscriptions is 0. */
  churnRate: string | null;
  churnedMrr: Money;
}

export interface ChurnSeries {
  asOf: IsoDateString;
  currency: string;
  months: ChurnMonth[];
}

/** One row of GET /analytics/renewals. */
export interface UpcomingRenewal {
  id: string;
  status: SubscriptionStatus;
  amount: Money;
  currency: string;
  interval: BillingInterval;
  intervalCount: number;
  nextBillingAt: IsoDateString;
  trialEnd: IsoDateString | null;
  customer: { id: string; name: string; email: string | null };
  plan: { id: string; name: string };
}

export interface SeriesParams {
  months?: number;
  currency?: string;
}

export interface RenewalParams {
  days?: number;
  page?: number;
  limit?: number;
}
