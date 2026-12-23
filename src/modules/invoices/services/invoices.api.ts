import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import {
  unwrap,
  unwrapList,
  type ApiResponse,
  type Paginated,
} from "@/lib/api/response";
import type {
  Invoice,
  InvoiceListParams,
  VoidInvoicePayload,
} from "@/modules/invoices/types/invoices.types";

function compactParams(params: InvoiceListParams): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") result[key] = value;
  }
  return result;
}

export async function listInvoices(
  merchantId: string,
  params: InvoiceListParams,
  options: ApiRequestOptions = {},
): Promise<Paginated<Invoice>> {
  const response = await api.get<ApiResponse<Invoice[]>>(ENDPOINTS.INVOICES.LIST, {
    headers: merchantHeaders(merchantId),
    params: compactParams(params),
    signal: options.signal,
  });
  return unwrapList(response.data);
}

export async function getInvoice(
  merchantId: string,
  id: string,
  options: ApiRequestOptions = {},
): Promise<Invoice> {
  const response = await api.get<ApiResponse<Invoice>>(
    ENDPOINTS.INVOICES.DETAIL(id),
    { headers: merchantHeaders(merchantId), signal: options.signal },
  );
  return unwrap(response.data);
}

export async function sendInvoice(merchantId: string, id: string): Promise<Invoice | null> {
  const response = await api.post<ApiResponse<Invoice | null>>(
    ENDPOINTS.INVOICES.SEND(id),
    {},
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function voidInvoice(
  merchantId: string,
  id: string,
  payload: VoidInvoicePayload,
): Promise<Invoice | null> {
  const response = await api.post<ApiResponse<Invoice | null>>(
    ENDPOINTS.INVOICES.VOID(id),
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

/**
 * The documented contract for generating a pay link is not finalized.
 * Accept a plain string or an object with common link property names and
 * fail honestly when the API returns none of them.
 */
export async function createInvoicePayLink(
  merchantId: string,
  id: string,
): Promise<string> {
  const response = await api.post<ApiResponse<unknown>>(
    ENDPOINTS.INVOICES.PAY_LINK(id),
    {},
    { headers: merchantHeaders(merchantId) },
  );
  const data = unwrap(response.data);
  let url: unknown = data;
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    url = record.url ?? record.payUrl ?? record.payLink ?? record.link;
  }
  if (typeof url !== "string" || !url.trim()) {
    throw new Error("The billing service did not return a payment link.");
  }
  return url;
}

export type InvoicePdfResult = { kind: "blob"; blob: Blob } | { kind: "url"; url: string };

export async function fetchInvoicePdf(
  merchantId: string,
  id: string,
): Promise<InvoicePdfResult> {
  const response = await api.get<Blob>(ENDPOINTS.INVOICES.PDF(id), {
    headers: { ...merchantHeaders(merchantId), Accept: "application/pdf, application/json" },
    responseType: "blob",
  });

  const contentType = String(response.headers["content-type"] ?? "");
  if (contentType.includes("application/json")) {
    const text = await response.data.text();
    let parsed: ApiResponse<unknown> | null = null;
    try {
      parsed = JSON.parse(text) as ApiResponse<unknown>;
    } catch {
      throw new Error("The billing service returned an unreadable PDF response.");
    }
    const data = parsed.data;
    let url: unknown = data;
    if (data && typeof data === "object") {
      const record = data as Record<string, unknown>;
      url = record.url ?? record.pdfUrl ?? record.downloadUrl;
    }
    if (typeof url !== "string" || !url.trim()) {
      throw new Error(parsed.message || "The billing service did not return a PDF link.");
    }
    return { kind: "url", url };
  }

  return { kind: "blob", blob: response.data };
}
