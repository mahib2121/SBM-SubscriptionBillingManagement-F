import type { BillingInterval, CurrencyCode } from "@/lib/constants";

export interface PlanProductSummary {
  id: string;
  name: string;
  isActive?: boolean;
}

export interface Plan {
  id: string;
  productId: string;
  product?: PlanProductSummary;
  name: string;
  amount: string;
  currency: string;
  interval: BillingInterval;
  intervalCount: number;
  trialDays: number;
  setupFee: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlanListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  productId?: string;
}

export interface PlanPayload {
  productId: string;
  name: string;
  amount: number;
  currency: CurrencyCode;
  interval: BillingInterval;
  intervalCount: number;
  trialDays: number;
  setupFee: number;
}
