import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import {
  unwrap,
  unwrapList,
  type ApiResponse,
  type Paginated,
} from "@/lib/api/response";
import type {
  Payment,
  PaymentListParams,
  RecordPaymentPayload,
} from "@/modules/payments/types/payments.types";

function compactParams(params: PaymentListParams): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") result[key] = value;
  }
  return result;
}

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function listPayments(
  merchantId: string,
  params: PaymentListParams,
  options: ApiRequestOptions = {},
): Promise<Paginated<Payment>> {
  const response = await api.get<ApiResponse<Payment[]>>(ENDPOINTS.PAYMENTS.LIST, {
    headers: merchantHeaders(merchantId),
    params: compactParams(params),
    signal: options.signal,
  });
  return unwrapList(response.data);
}

export async function recordInvoicePayment(
  merchantId: string,
  invoiceId: string,
  payload: RecordPaymentPayload,
  idempotencyKey: string = createIdempotencyKey(),
): Promise<Payment> {
  const response = await api.post<ApiResponse<Payment>>(
    ENDPOINTS.PAYMENTS.RECORD_FOR_INVOICE(invoiceId),
    payload,
    {
      headers: {
        ...merchantHeaders(merchantId),
        "Idempotency-Key": idempotencyKey,
      },
    },
  );
  return unwrap(response.data);
}
