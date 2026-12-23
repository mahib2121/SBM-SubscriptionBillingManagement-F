import type {
  ManualPaymentMethod,
  PaymentMethod,
  PaymentStatus,
} from "@/lib/constants";

export type PaymentGateway = "MANUAL" | "SSLCOMMERZ";

export interface PaymentInvoiceSummary {
  id: string;
  number: string;
  customer?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: string;
  currency: string;
  method?: PaymentMethod | null;
  gateway: PaymentGateway;
  status: PaymentStatus;
  gatewayTxnId?: string | null;
  gatewaySessionId?: string | null;
  reference?: string | null;
  note?: string | null;
  failureReason?: string | null;
  recordedById?: string | null;
  recordedBy?: {
    id: string;
    name: string;
    email: string;
  } | null;
  invoice?: PaymentInvoiceSummary | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentListParams {
  page?: number;
  limit?: number;
  status?: string;
  method?: string;
  invoiceId?: string;
}

export interface RecordPaymentPayload {
  amount: number;
  method: ManualPaymentMethod;
  reference?: string;
  note?: string;
  paidAt?: string;
}
