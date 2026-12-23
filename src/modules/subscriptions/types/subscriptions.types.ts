import type {
  BillingInterval,
  SubscriptionStatus,
} from "@/lib/constants";

export interface SubscriptionCustomerSummary {
  id: string;
  name: string;
  email: string;
}

export interface SubscriptionPlanSummary {
  id: string;
  name: string;
  productId?: string;
  product?: { id: string; name: string };
}

export interface SubscriptionInvoiceSummary {
  id: string;
  number: string;
  status: string;
  total: string;
  amountPaid?: string;
  currency: string;
  dueDate: string;
  periodStart?: string;
  periodEnd?: string;
  createdAt?: string;
}

export interface SubscriptionEvent {
  id: string;
  subscriptionId?: string;
  type: string;
  fromStatus?: SubscriptionStatus | null;
  toStatus?: SubscriptionStatus;
  occurredAt: string;
  meta?: Record<string, unknown> | null;
}

export interface Subscription {
  id: string;
  customerId: string;
  planId: string;
  status: SubscriptionStatus;
  amount: string;
  currency: string;
  interval: BillingInterval;
  intervalCount: number;
  setupFee: string;
  startDate: string;
  trialEnd?: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  billingAnchorDay?: number;
  nextBillingAt?: string | null;
  pendingPlanId?: string | null;
  cancelAtPeriodEnd: boolean;
  cancelReason?: string | null;
  canceledAt?: string | null;
  pausedAt?: string | null;
  customer?: SubscriptionCustomerSummary;
  plan?: SubscriptionPlanSummary;
  events?: SubscriptionEvent[];
  invoices?: SubscriptionInvoiceSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  customerId?: string;
}

export interface CreateSubscriptionPayload {
  customerId: string;
  planId: string;
  startDate: string;
  skipTrial: boolean;
}

export interface CancelSubscriptionPayload {
  atPeriodEnd: boolean;
  reason?: string;
}
