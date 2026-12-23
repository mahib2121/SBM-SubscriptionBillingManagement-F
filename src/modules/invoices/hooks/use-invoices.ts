"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/api-error";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import {
  createInvoicePayLink,
  fetchInvoicePdf,
  getInvoice,
  listInvoices,
  sendInvoice,
  voidInvoice,
  type InvoicePdfResult,
} from "@/modules/invoices/services/invoices.api";
import type {
  InvoiceListParams,
  VoidInvoicePayload,
} from "@/modules/invoices/types/invoices.types";

export const invoiceKeys = {
  all: (merchantId: string) => ["merchants", merchantId, "invoices"] as const,
  lists: (merchantId: string) => [...invoiceKeys.all(merchantId), "list"] as const,
  list: (merchantId: string, params: InvoiceListParams) =>
    [...invoiceKeys.lists(merchantId), params] as const,
  details: (merchantId: string) => [...invoiceKeys.all(merchantId), "detail"] as const,
  detail: (merchantId: string, id: string) =>
    [...invoiceKeys.details(merchantId), id] as const,
};

async function invalidateInvoiceData(
  queryClient: ReturnType<typeof useQueryClient>,
  merchantId: string,
  invoiceId?: string,
) {
  await Promise.all(
    ["invoices", "subscriptions", "analytics", "activity", "payments"].map((root) =>
      queryClient.invalidateQueries({
        queryKey: ["merchants", merchantId, root],
      }),
    ),
  );
  if (invoiceId) {
    await queryClient.invalidateQueries({
      queryKey: invoiceKeys.detail(merchantId, invoiceId),
    });
  }
}

export function useInvoices(params: InvoiceListParams) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: invoiceKeys.list(merchantId, params),
    queryFn: ({ signal }) => listInvoices(merchantId, params, { signal }),
  });
}

export function useInvoice(id: string) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: invoiceKeys.detail(merchantId, id),
    queryFn: ({ signal }) => getInvoice(merchantId, id, { signal }),
    enabled: Boolean(id),
  });
}

export function useSendInvoice() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sendInvoice(merchantId, id),
    onSuccess: async (_data, id) => {
      await invalidateInvoiceData(queryClient, merchantId, id);
      toast.success("Invoice sent to the customer");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useVoidInvoice() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: VoidInvoicePayload }) =>
      voidInvoice(merchantId, id, payload),
    onSuccess: async (_data, variables) => {
      await invalidateInvoiceData(queryClient, merchantId, variables.id);
      toast.success("Invoice voided");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useCreatePayLink() {
  const merchantId = useRequiredMerchantId();
  return useMutation({
    mutationFn: (id: string) => createInvoicePayLink(merchantId, id),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useFetchInvoicePdf() {
  const merchantId = useRequiredMerchantId();
  return useMutation<InvoicePdfResult, Error, string>({
    mutationFn: (id: string) => fetchInvoicePdf(merchantId, id),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
