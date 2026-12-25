import type {
  BillingInterval,
  InvoiceStatus,
  IsoDateString,
  Money,
  PageParams,
  SubscriptionStatus,
} from "@/types/api";

/** Customer object (apiendpoint.md → Customers). */
export interface Customer {
  id: string;
  merchantId: string;
  name: string;
  /** Lowercase */
  email: string;
  phone: string | null;
  company: string | null;
  billingAddress: string | null;
  /** BIN / VAT registration number */
  vatNumber: string | null;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
  deletedAt: IsoDateString | null;
  /** GET /customers adds `subscriptions`; GET /customers/:id adds `subscriptions` and `invoices`. */
  _count?: { subscriptions?: number; invoices?: number };
}

/** GET /customers query. */
export interface CustomerFilters extends PageParams {
  /** ≤ 100 chars; matches name, email or company. */
  search?: string;
}

/** POST /customers body; PATCH sends any subset. `null` clears an optional field. */
export interface CustomerInput {
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  billingAddress: string | null;
  vatNumber: string | null;
}

/** One row of GET /customers/:id/subscriptions (subscription fields + a plan summary). */
export interface CustomerSubscription {
  id: string;
  status: SubscriptionStatus;
  amount: Money;
  currency: string;
  interval: BillingInterval;
  intervalCount: number;
  startDate: IsoDateString;
  nextBillingAt: IsoDateString | null;
  cancelAtPeriodEnd: boolean;
  plan: {
    id: string;
    name: string;
    amount: Money;
    currency: string;
    interval: BillingInterval;
    intervalCount: number;
  };
}

/** The invoice fields the customer page shows (GET /invoices?customerId=). */
export interface CustomerInvoice {
  id: string;
  number: string;
  status: InvoiceStatus;
  currency: string;
  total: Money;
  amountDue: Money;
  dueDate: IsoDateString | null;
  issuedAt: IsoDateString | null;
}
