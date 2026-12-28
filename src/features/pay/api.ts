import axios from "axios";

import { normalizeCheckout, normalizePayInvoice } from "./normalize";
import type { PayCheckoutResult, PayInvoice } from "./types";

/**
 * Axios instance for the public pay flow (browser side).
 * Deliberately NOT `@/lib/api-client`: no `X-Merchant-Id` header and no refresh-token → /login
 * redirect. A customer paying an invoice is not a dashboard user.
 */
export const payHttp = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const path = (token: string) => `/pay/${encodeURIComponent(token)}`;

export const payApi = {
  /** GET /pay/:token, used by the success page to poll for PAID. */
  get: async (token: string): Promise<PayInvoice> => {
    const res = await payHttp.get<unknown>(path(token));
    const invoice = normalizePayInvoice(res.data);
    if (!invoice) throw new Error("Unexpected response from the server.");
    return invoice;
  },
  /** POST /pay/:token/checkout (no body). Returns the Stripe Checkout URL. */
  checkout: async (token: string): Promise<PayCheckoutResult> => {
    const res = await payHttp.post<unknown>(`${path(token)}/checkout`);
    const result = normalizeCheckout(res.data);
    if (!result) throw new Error("Online payment is unavailable right now. Try again later.");
    return result;
  },
  /** POST /pay/verify-session { sessionId } — reconciles the Stripe session immediately & returns receipt. */
  verifySession: async (sessionId: string): Promise<PayInvoice> => {
    const res = await payHttp.post<unknown>("/pay/verify-session", { sessionId });
    const invoice = normalizePayInvoice(res.data);
    if (!invoice) throw new Error("Unexpected response from the server.");
    return invoice;
  },
};
