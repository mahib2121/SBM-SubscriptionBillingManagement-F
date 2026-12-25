import { api, cleanParams, unwrap, unwrapList } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

import type { Invoice, InvoiceFilters, PayLinkResult, SendInvoiceResult } from "./types";

/** Read the filename from `Content-Disposition: attachment; filename="ACME-2027-0001.pdf"`. */
function filenameFromDisposition(header: unknown): string | null {
  if (typeof header !== "string") return null;
  const star = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(header);
  if (star) {
    try {
      return decodeURIComponent(star[1].trim().replace(/^"|"$/g, ""));
    } catch {
      /* fall through */
    }
  }
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain ? plain[1].trim() : null;
}

/**
 * When a blob request fails, axios gives us the error body as a Blob.
 * Parse it back into JSON so getApiError() can read `code` / `message`.
 */
async function rethrowBlobError(err: unknown): Promise<never> {
  const e = err as { response?: { data?: unknown } };
  const data = e?.response?.data;
  if (typeof Blob !== "undefined" && data instanceof Blob) {
    try {
      const text = await data.text();
      e.response!.data = JSON.parse(text);
    } catch {
      /* leave the body as is */
    }
  }
  throw err;
}

export const invoiceApi = {
  list: (f: InvoiceFilters) =>
    unwrapList(api.get<ApiResponse<Invoice[]>>("/invoices", { params: cleanParams(f) })),

  get: (id: string) => unwrap(api.get<ApiResponse<Invoice>>(`/invoices/${id}`)),

  /** GET /invoices/:id/pdf → the PDF as a Blob plus the server's filename (if any). */
  pdf: async (id: string): Promise<{ blob: Blob; filename: string | null }> => {
    try {
      const res = await api.get<Blob>(`/invoices/${id}/pdf`, {
        responseType: "blob",
        headers: { Accept: "application/pdf" },
      });
      return { blob: res.data, filename: filenameFromDisposition(res.headers["content-disposition"]) };
    } catch (err) {
      return rethrowBlobError(err);
    }
  },

  send: (id: string) => unwrap(api.post<ApiResponse<SendInvoiceResult>>(`/invoices/${id}/send`)),

  /** `reason` is required, 3–500 characters. */
  void: (id: string, reason: string) =>
    unwrap(api.post<ApiResponse<Invoice>>(`/invoices/${id}/void`, { reason })),

  /** Stripe Checkout session for what is still owed. Same key → same payment attempt. */
  payLink: (id: string, idempotencyKey: string) =>
    unwrap(
      api.post<ApiResponse<PayLinkResult>>(`/invoices/${id}/pay-link`, undefined, {
        headers: { "Idempotency-Key": idempotencyKey },
      }),
    ),
};
