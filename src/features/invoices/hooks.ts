"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getErrorMessage } from "@/lib/errors";
import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";

import { invoiceApi } from "./api";
import type { Invoice, InvoiceFilters } from "./types";
import { friendlyInvoiceError, newIdempotencyKey, payLinkErrorMessage, saveBlob } from "./utils";

export const invoiceKeys = {
  all: (m: MerchantKey) => mk(m, "invoices"),
  lists: (m: MerchantKey) => mk(m, "invoices", "list"),
  list: (m: MerchantKey, f: InvoiceFilters) => mk(m, "invoices", "list", f),
  detail: (m: MerchantKey, id: string) => mk(m, "invoices", "detail", id),
};

/** GET /invoices with filters (status, search, from, to, customerId, subscriptionId, page, limit). */
export function useInvoices(filters: InvoiceFilters, options: { enabled?: boolean } = {}) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: invoiceKeys.list(m, filters),
    queryFn: () => invoiceApi.list(filters),
    placeholderData: keepPreviousData,
    enabled: !!m && (options.enabled ?? true),
  });
}

/** GET /invoices/:id */
export function useInvoice(id: string | undefined) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: invoiceKeys.detail(m, id ?? ""),
    queryFn: () => invoiceApi.get(id as string),
    enabled: !!m && !!id,
  });
}

/** Put a fresh invoice into the cache and refresh every list. */
function useStoreInvoice() {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return (invoice?: Invoice) => {
    if (invoice?.id) qc.setQueryData(invoiceKeys.detail(m, invoice.id), invoice);
    qc.invalidateQueries({ queryKey: invoiceKeys.all(m) });
  };
}

/** POST /invoices/:id/send — toasts "Sent to …" or the error. */
export function useSendInvoice(id: string) {
  return useMutation({
    mutationFn: () => invoiceApi.send(id),
    onSuccess: (data) => toast.success(`Sent to ${data.sentTo}`),
    onError: (err) => toast.error(getErrorMessage(friendlyInvoiceError(err))),
  });
}

/**
 * POST /invoices/:id/void. Used inside ConfirmDialog, which toasts errors,
 * so this throws friendly errors instead of toasting them.
 */
export function useVoidInvoice(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  const store = useStoreInvoice();
  return useMutation({
    mutationFn: async (reason: string) => {
      const trimmed = reason.trim();
      if (trimmed.length < 3) throw new Error("Enter a reason of at least 3 characters.");
      if (trimmed.length > 500) throw new Error("The reason can be at most 500 characters.");
      try {
        return await invoiceApi.void(id, trimmed);
      } catch (err) {
        throw friendlyInvoiceError(err);
      }
    },
    onSuccess: (invoice) => {
      store(invoice);
      qc.invalidateQueries({ queryKey: mk(m, "analytics") });
      qc.invalidateQueries({ queryKey: mk(m, "subscriptions") });
      qc.invalidateQueries({ queryKey: mk(m, "customers") });
      toast.success("Invoice voided");
    },
  });
}

/** Download GET /invoices/:id/pdf and save it as `<number>.pdf`. */
export function useDownloadInvoicePdf(invoice: Pick<Invoice, "id" | "number"> | undefined) {
  return useMutation({
    mutationFn: async () => {
      if (!invoice) throw new Error("Invoice not loaded yet.");
      const { blob } = await invoiceApi.pdf(invoice.id);
      saveBlob(blob, `${invoice.number}.pdf`);
    },
    onError: (err) => toast.error(getErrorMessage(friendlyInvoiceError(err), "Could not download the PDF.")),
  });
}

/**
 * POST /invoices/:id/pay-link — Stripe Checkout session.
 * A new Idempotency-Key is used per call; errors are mapped to friendly text and toasted.
 */
export function useCreatePayLink(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: () => invoiceApi.payLink(id, newIdempotencyKey()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: mk(m, "payments") });
    },
    onError: (err) => {
      toast.error(payLinkErrorMessage(err));
      // The balance or status may have changed under us; refresh the invoice.
      qc.invalidateQueries({ queryKey: invoiceKeys.detail(m, id) });
    },
  });
}
