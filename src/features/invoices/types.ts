import type { IsoDateString, InvoiceStatus, Money, PageParams } from "@/types/api";

/** Invoice line item (apiendpoint.md → Invoice object → lineItems). */
export interface InvoiceLineItem {
  id: string;
  merchantId: string;
  invoiceId: string;
  description: string;
  quantity: number;
  unitAmount: Money;
  amount: Money;
  sortOrder: number;
  createdAt: IsoDateString;
}

/** Invoice object (apiendpoint.md → Invoices). Money fields are strings with 2 decimals. */
export interface Invoice {
  id: string;
  merchantId: string;
  customerId: string;
  subscriptionId: string | null;
  /** `<invoicePrefix>-<year>-<sequence>` */
  number: string;
  status: InvoiceStatus;
  periodStart: IsoDateString | null;
  periodEnd: IsoDateString | null;
  currency: string;
  subtotal: Money;
  /** Percentage, e.g. "15.00" */
  vatRate: Money;
  vatAmount: Money;
  total: Money;
  amountPaid: Money;
  /** total − amountPaid; "0.00" when VOID */
  amountDue: Money;
  billToName: string;
  billToEmail: string;
  billToCompany: string | null;
  billToAddress: string | null;
  billToVatNumber: string | null;
  /** Identifies the invoice in the public pay link `/pay/<payToken>`. */
  payToken: string | null;
  pdfKey: string | null;
  dueDate: IsoDateString | null;
  issuedAt: IsoDateString | null;
  paidAt: IsoDateString | null;
  voidedAt: IsoDateString | null;
  voidReason: string | null;
  /** Present on GET /invoices/:id; lists may include it too. */
  lineItems?: InvoiceLineItem[];
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
}

/** GET /invoices query. `from` / `to` are YYYY-MM-DD on issuedAt (merchant timezone, inclusive). */
export interface InvoiceFilters extends PageParams {
  status?: InvoiceStatus | string;
  customerId?: string;
  subscriptionId?: string;
  search?: string;
  from?: string;
  to?: string;
}

/** POST /invoices/:id/send → data */
export interface SendInvoiceResult {
  sentTo: string;
}

/** POST /invoices/:id/pay-link → data */
export interface PayLinkResult {
  payment: { id: string; status: string };
  checkout: { redirectUrl: string; sessionId: string };
}
