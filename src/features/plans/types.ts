import type { BillingInterval, IsoDateString, Money, PageParams } from "@/types/api";

/** Plan object (apiendpoint.md "Plans"). */
export interface Plan {
  id: string;
  merchantId: string;
  productId: string;
  /** `{ id, name, isActive }`; may be missing on plans embedded in GET /products/:id. */
  product?: { id: string; name: string; isActive: boolean };
  name: string;
  amount: Money;
  /** ISO 4217, uppercase. */
  currency: string;
  interval: BillingInterval;
  intervalCount: number;
  trialDays: number;
  /** Charged once, on the first invoice. */
  setupFee: Money;
  /** `false` once archived; archived plans cannot get new subscriptions. */
  isActive: boolean;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
}

/** GET /plans/:id adds the count of TRIALING, ACTIVE, PAST_DUE and PAUSED subscriptions. */
export interface PlanDetail extends Plan {
  activeSubscriptions: number;
}

export const PLAN_STATUS_FILTERS = ["active", "archived"] as const;

export interface PlanFilters extends PageParams {
  search?: string;
  status?: string;
  productId?: string;
  interval?: string;
}

/** POST /plans body. Money as a 2-decimal string. */
export interface CreatePlanInput {
  productId: string;
  name: string;
  amount: Money;
  currency?: string;
  interval?: BillingInterval;
  intervalCount?: number;
  trialDays?: number;
  setupFee?: Money;
}

/** PATCH /plans/:id: only these fields may change (product, currency and interval are fixed). */
export interface UpdatePlanInput {
  name?: string;
  amount?: Money;
  trialDays?: number;
  setupFee?: Money;
}
