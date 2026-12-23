import type { InvoiceStatus } from "@/lib/constants";
import type { Payment } from "@/modules/payments/types/payments.types";

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitAmount: string;
  amount: string;
  sortOrder?: number;
}

export interface InvoiceCustomerSummary {
  id: string;
  name: string;
  email: string;
  company?: string | null;
}

export interface InvoiceSubscriptionSummary {
  id: string;
  status?: string;
  plan?: {
    id: string;
    name: string;
  } | null;
}

export interface Invoice {
  id: string;
  number: string;
  status: InvoiceStatus;
  customerId: string;
  subscriptionId: string;
  customer?: InvoiceCustomerSummary | null;
  subscription?: InvoiceSubscriptionSummary | null;
  periodStart: string;
  periodEnd: string;
  currency: string;
  subtotal: string;
  vatRate: string;
  vatAmount: string;
  total: string;
  amountPaid: string;
  billToName?: string;
  billToEmail?: string;
  billToCompany?: string | null;
  billToAddress?: string | null;
  billToVatNumber?: string | null;
  dueDate: string;
  issuedAt?: string | null;
  paidAt?: string | null;
  voidedAt?: string | null;
  voidReason?: string | null;
  lineItems?: InvoiceLineItem[];
  payments?: Payment[];
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  customerId?: string;
  subscriptionId?: string;
}

export interface VoidInvoicePayload {
  reason?: string;
}
