"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getApiError } from "@/lib/errors";
import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";

import { paymentApi } from "./api";
import type { PaymentFilters, RecordPaymentInput } from "./types";

export const paymentKeys = {
  all: (m: MerchantKey) => mk(m, "payments"),
  list: (m: MerchantKey, f: PaymentFilters) => mk(m, "payments", "list", f),
};

/** GET /payments with filters (status, gateway, method, invoiceId, search, from, to, page, limit). */
export function usePayments(filters: PaymentFilters, options: { enabled?: boolean } = {}) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: paymentKeys.list(m, filters),
    queryFn: () => paymentApi.list(filters),
    placeholderData: keepPreviousData,
    enabled: !!m && (options.enabled ?? true),
  });
}

/** Payments for one invoice (GET /payments?invoiceId=). */
export function useInvoicePayments(invoiceId: string | undefined, page = 1, limit = 50) {
  return usePayments({ invoiceId, page, limit }, { enabled: !!invoiceId });
}

/** Thrown when an endpoint the plan expects is not on the backend yet (phase E). */
export class EndpointNotAvailableError extends Error {
  constructor(message = "Not available on the backend yet.") {
    super(message);
    this.name = "EndpointNotAvailableError";
  }
}

/** A 404 without a known resource code, or a 501, means the route itself does not exist yet. */
export function isEndpointMissing(err: unknown, knownNotFoundCodes: readonly string[] = []): boolean {
  if (err instanceof EndpointNotAvailableError) return true;
  const e = getApiError(err);
  if (e.status === 501) return true;
  return e.status === 404 && !(e.code && knownNotFoundCodes.includes(e.code));
}

/** Codes from POST /invoices/:id/payments mapped to friendly text (plan 7.4). */
const RECORD_MESSAGES: Record<string, string> = {
  OVERPAYMENT: "Amount is more than what is owed.",
  INVOICE_NOT_PAYABLE: "This invoice cannot take a payment in its current state.",
  INVOICE_NOT_FOUND: "This invoice no longer exists.",
  INVOICE_BALANCE_CHANGED: "The amount due changed. Refresh and try again.",
  IDEMPOTENCY_KEY_CONFLICT: "This payment request clashed with another one. Close the dialog and try again.",
};

/**
 * POST /invoices/:id/payments (phase E). Used inside FormDialog, which toasts errors,
 * so this throws errors with friendly messages and never toasts itself.
 * The caller passes the Idempotency-Key generated when the dialog opened.
 */
export function useRecordPayment(invoiceId: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: async ({ input, idempotencyKey }: { input: RecordPaymentInput; idempotencyKey: string }) => {
      try {
        return await paymentApi.record(invoiceId, input, idempotencyKey);
      } catch (err) {
        if (isEndpointMissing(err, ["INVOICE_NOT_FOUND"])) {
          throw new EndpointNotAvailableError(
            "Recording manual payments is not available on the backend yet.",
          );
        }
        const e = getApiError(err);
        if (e.code && RECORD_MESSAGES[e.code] && e.fieldErrors.length === 0) {
          const friendly = new Error(RECORD_MESSAGES[e.code]) as Error & { code?: string };
          friendly.code = e.code;
          throw friendly;
        }
        throw err;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: mk(m, "invoices") });
      qc.invalidateQueries({ queryKey: paymentKeys.all(m) });
      qc.invalidateQueries({ queryKey: mk(m, "analytics") });
      qc.invalidateQueries({ queryKey: mk(m, "subscriptions") });
      qc.invalidateQueries({ queryKey: mk(m, "customers") });
    },
  });
}
