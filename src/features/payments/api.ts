import { api, cleanParams, unwrap, unwrapList } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

import type { Payment, PaymentFilters, RecordPaymentInput, RecordPaymentResult } from "./types";

export const paymentApi = {
  list: (f: PaymentFilters) =>
    unwrapList(api.get<ApiResponse<Payment[]>>("/payments", { params: cleanParams(f) })),

  /** Phase E: POST /invoices/:id/payments. Same Idempotency-Key → recorded once. */
  record: (invoiceId: string, input: RecordPaymentInput, idempotencyKey: string) =>
    unwrap(
      api.post<ApiResponse<RecordPaymentResult>>(`/invoices/${invoiceId}/payments`, cleanParams(input), {
        headers: { "Idempotency-Key": idempotencyKey },
      }),
    ),
};
