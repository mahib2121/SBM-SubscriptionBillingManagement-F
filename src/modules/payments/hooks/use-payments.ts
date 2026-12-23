"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/api-error";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import {
  listPayments,
  recordInvoicePayment,
} from "@/modules/payments/services/payments.api";
import type {
  PaymentListParams,
  RecordPaymentPayload,
} from "@/modules/payments/types/payments.types";

export const paymentKeys = {
  all: (merchantId: string) => ["merchants", merchantId, "payments"] as const,
  lists: (merchantId: string) => [...paymentKeys.all(merchantId), "list"] as const,
  list: (merchantId: string, params: PaymentListParams) =>
    [...paymentKeys.lists(merchantId), params] as const,
};

export function usePayments(params: PaymentListParams) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: paymentKeys.list(merchantId, params),
    queryFn: ({ signal }) => listPayments(merchantId, params, { signal }),
  });
}

export function useRecordPayment() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      invoiceId,
      payload,
      idempotencyKey,
    }: {
      invoiceId: string;
      payload: RecordPaymentPayload;
      idempotencyKey: string;
    }) => recordInvoicePayment(merchantId, invoiceId, payload, idempotencyKey),
    onSuccess: async () => {
      await Promise.all(
        ["payments", "invoices", "subscriptions", "analytics", "activity"].map(
          (root) =>
            queryClient.invalidateQueries({
              queryKey: ["merchants", merchantId, root],
            }),
        ),
      );
      toast.success("Payment recorded");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
