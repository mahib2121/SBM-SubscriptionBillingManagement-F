import type {
  BillingInterval,
  InvoiceStatus,
  IsoDateString,
  Money,
  PageParams,
  SubscriptionEventType,
  SubscriptionStatus,
} from "@/types/api";
import type { Customer } from "@/features/customers/types";

/** Subscription object (apiendpoint.md → Subscriptions). */
export interface Subscription {
  id: string;
  merchantId: string;
  customerId: string;
  planId: string;
  status: SubscriptionStatus;
  /** Price per period, copied from the plan at creation. */
  amount: Money;
  currency: string;
  interval: BillingInterval;
  intervalCount: number;
  setupFee: Money;
  startDate: IsoDateString;
  trialEnd: IsoDateString | null;
  currentPeriodStart: IsoDateString;
  currentPeriodEnd: IsoDateString;
  billingAnchorDay: number;
  /** null when paused or canceled */
  nextBillingAt: IsoDateString | null;
  pendingPlanId: string | null;
  cancelAtPeriodEnd: boolean;
  cancelReason: string | null;
  canceledAt: IsoDateString | null;
  pausedAt: IsoDateString | null;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
}

export interface SubscriptionPlanSummary {
  id: string;
  name: string;
  amount: Money;
  currency: string;
  interval: BillingInterval;
  intervalCount: number;
  trialDays?: number;
  setupFee?: Money;
  isActive?: boolean;
  productId?: string;
}

/** GET /subscriptions row. */
export interface SubscriptionListItem extends Subscription {
  customer: { id: string; name: string; email: string };
  plan: SubscriptionPlanSummary;
}

export interface SubscriptionEvent {
  id: string;
  type: SubscriptionEventType;
  fromStatus: SubscriptionStatus | null;
  toStatus: SubscriptionStatus | null;
  meta: Record<string, unknown> | null;
  occurredAt: IsoDateString;
  createdAt: IsoDateString;
}

/** The invoice fields embedded in GET /subscriptions/:id. */
export interface SubscriptionInvoice {
  id: string;
  number: string;
  status: InvoiceStatus;
  currency: string;
  subtotal: Money;
  vatRate: string;
  vatAmount: Money;
  total: Money;
  amountPaid: Money;
  amountDue?: Money;
  dueDate: IsoDateString | null;
  issuedAt?: IsoDateString | null;
  periodStart?: IsoDateString;
  periodEnd?: IsoDateString;
}

/** GET /subscriptions/:id. `events` and `invoices` are newest first. */
export interface SubscriptionDetail extends Subscription {
  customer: Customer;
  plan: SubscriptionPlanSummary;
  /** Not in the documented response yet; used for the banner if the backend adds it. */
  pendingPlan?: SubscriptionPlanSummary | null;
  events: SubscriptionEvent[];
  invoices: SubscriptionInvoice[];
}

/** GET /subscriptions query. */
export interface SubscriptionFilters extends PageParams {
  status?: string;
  customerId?: string;
}

/** POST /subscriptions body. */
export interface CreateSubscriptionInput {
  customerId: string;
  planId: string;
  /** ISO date-time; leave out for "now" (the simulation clock in sandbox merchants). */
  startDate?: string;
  skipTrial?: boolean;
}

export interface CancelSubscriptionInput {
  immediately: boolean;
  reason?: string;
}

/** Plan object (apiendpoint.md → Plans), as used by the plan pickers. */
export interface PlanOption {
  id: string;
  productId: string;
  product?: { id: string; name: string; isActive: boolean };
  name: string;
  amount: Money;
  currency: string;
  interval: BillingInterval;
  intervalCount: number;
  trialDays: number;
  setupFee: Money;
  isActive: boolean;
}
