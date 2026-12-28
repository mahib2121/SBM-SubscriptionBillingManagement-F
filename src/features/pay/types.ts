import type { InvoiceStatus, IsoDateString, Money } from "@/types/api";

/**
 * Public pay page types (plan 6.1). `GET /pay/:token` is not in apiendpoint.md yet ("Not reachable
 * yet"), so these follow the plan (flat object with `canPay`) and the invoice object in
 * apiendpoint.md. `normalizePayInvoice` maps whatever the backend sends onto this shape.
 */
export interface PayLineItem {
  description: string;
  quantity: number;
  unitAmount: Money;
  amount: Money;
}

export interface PayMerchant {
  name: string;
  logoUrl: string | null;
  email: string | null;
  /** IANA timezone used for dates; falls back to Asia/Dhaka. */
  timezone: string | null;
}

export interface PayInvoice {
  payToken?: string | null;
  number: string;
  status: InvoiceStatus;
  currency: string;
  periodStart: IsoDateString | null;
  periodEnd: IsoDateString | null;
  issuedAt: IsoDateString | null;
  dueDate: IsoDateString | null;
  paidAt: IsoDateString | null;
  voidedAt: IsoDateString | null;
  subtotal: Money;
  vatRate: Money | null;
  vatAmount: Money;
  total: Money;
  amountPaid: Money;
  amountDue: Money;
  billToName: string | null;
  billToCompany: string | null;
  lineItems: PayLineItem[];
  merchant: PayMerchant;
  /** True when the customer can start a Stripe Checkout for `amountDue`. */
  canPay: boolean;
  /**
   * False when the merchant has no online payment. Not always sent; when missing we infer it from
   * `canPay === false` on an invoice that still has something owed.
   */
  onlinePaymentEnabled: boolean | null;
  paymentReference?: string | null;
}

/** `POST /pay/:token/checkout` (no body). Same idea as POST /invoices/:id/pay-link. */
export interface PayCheckoutResult {
  redirectUrl: string;
  sessionId: string | null;
}

/** Result of the server-side fetch on the pay page. */
export type PayLookup =
  | { kind: "ok"; invoice: PayInvoice }
  | { kind: "not_found" }
  | { kind: "error"; status: number | null };
