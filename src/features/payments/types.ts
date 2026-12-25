import type {
  DateOnlyString,
  InvoiceStatus,
  IsoDateString,
  Money,
  PageParams,
  PaymentGateway,
  PaymentMethod,
  PaymentStatus,
} from "@/types/api";

/** Payment object (apiendpoint.md → Payments). */
export interface Payment {
  id: string;
  invoiceId: string;
  invoice?: { id: string; number: string; status: InvoiceStatus } | null;
  amount: Money;
  currency: string;
  /** null for Stripe payments today. */
  method: PaymentMethod | null;
  gateway: PaymentGateway;
  status: PaymentStatus;
  gatewayTxnId: string | null;
  gatewaySessionId: string | null;
  reference: string | null;
  note: string | null;
  /** Set when FAILED, e.g. CHECKOUT_SESSION_EXPIRED. */
  failureReason: string | null;
  paidAt: IsoDateString | null;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
}

/** GET /payments query. `from` / `to` are YYYY-MM-DD on createdAt. */
export interface PaymentFilters extends PageParams {
  status?: PaymentStatus | string;
  gateway?: PaymentGateway | string;
  method?: PaymentMethod | string;
  invoiceId?: string;
  search?: string;
  from?: string;
  to?: string;
}

/**
 * POST /invoices/:id/payments body (design doc §7.4; phase E, not built on the backend yet).
 * Amount is sent as a 2-decimal string.
 */
export interface RecordPaymentInput {
  amount: Money;
  method: PaymentMethod;
  reference?: string;
  note?: string;
  paidAt: DateOnlyString;
}

/** POST /invoices/:id/payments → data (design doc §7.4). */
export interface RecordPaymentResult {
  payment: { id: string; amount: Money; status: PaymentStatus };
  invoice: { id: string; status: InvoiceStatus; amountPaid: Money };
  subscription?: { id: string; status: string } | null;
}
