import { getApiError } from "@/lib/errors";
import { isPositiveAmount, toCents } from "@/features/payments/money";

import type { Invoice } from "./types";

export interface ActionState {
  allowed: boolean;
  /** Why the action is disabled (shown next to / under the button). */
  reason?: string;
}

/** Void: only OPEN or OVERDUE with nothing paid (POST /invoices/:id/void → INVOICE_NOT_VOIDABLE). */
export function voidState(inv: Pick<Invoice, "status" | "amountPaid">): ActionState {
  if (inv.status === "VOID") return { allowed: false, reason: "This invoice is already void." };
  if (inv.status !== "OPEN" && inv.status !== "OVERDUE") {
    return { allowed: false, reason: "Only open or overdue invoices can be voided." };
  }
  if (toCents(inv.amountPaid) !== BigInt(0)) {
    return { allowed: false, reason: "A payment has been recorded on this invoice, so it cannot be voided." };
  }
  return { allowed: true };
}

/** Send: not DRAFT or VOID (INVOICE_NOT_SENDABLE). */
export function sendState(inv: Pick<Invoice, "status">): ActionState {
  if (inv.status === "DRAFT") return { allowed: false, reason: "Draft invoices cannot be sent yet." };
  if (inv.status === "VOID") return { allowed: false, reason: "Void invoices cannot be sent." };
  return { allowed: true };
}

/** PDF: not DRAFT (INVOICE_NOT_ISSUED). */
export function pdfState(inv: Pick<Invoice, "status">): ActionState {
  if (inv.status === "DRAFT") return { allowed: false, reason: "The PDF is available once the invoice is issued." };
  return { allowed: true };
}

/** Payable (pay link, record payment): OPEN, PARTIALLY_PAID or OVERDUE with something owed. */
export function payState(inv: Pick<Invoice, "status" | "amountDue">): ActionState {
  if (inv.status === "PAID") return { allowed: false, reason: "This invoice is fully paid." };
  if (inv.status === "VOID") return { allowed: false, reason: "This invoice is void." };
  if (inv.status === "DRAFT") return { allowed: false, reason: "Draft invoices cannot be paid yet." };
  if (!isPositiveAmount(inv.amountDue)) return { allowed: false, reason: "Nothing is owed on this invoice." };
  return { allowed: true };
}

/** Public pay page URL: `<NEXT_PUBLIC_APP_URL>/pay/<payToken>` (plan 5.4). */
export function payPageUrl(payToken: string | null | undefined): string | null {
  if (!payToken) return null;
  const configured = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  const origin = configured || (typeof window !== "undefined" ? window.location.origin : "");
  return `${origin}/pay/${encodeURIComponent(payToken)}`;
}

/** Fresh Idempotency-Key. `crypto.randomUUID` needs a secure context, so fall back if missing. */
export function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

/** Save a Blob as a file download. */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Friendly text for POST /invoices/:id/pay-link errors (apiendpoint.md). */
const PAY_LINK_MESSAGES: Record<string, string> = {
  INVOICE_NOT_FOUND: "This invoice no longer exists.",
  INVOICE_NOT_PAYABLE: "This invoice cannot be paid: it is not open, partly paid or overdue, or nothing is owed.",
  INVOICE_BALANCE_CHANGED: "The amount due changed while a payment was pending. Try again.",
  IDEMPOTENCY_KEY_CONFLICT: "This payment request clashed with another one. Try again.",
  PAYMENT_ALREADY_COMPLETED: "This payment attempt has already been completed. Refresh the invoice.",
  PAYMENT_PROCESSING: "Stripe has taken the payment and is confirming it. Refresh in a minute.",
  CHECKOUT_SESSION_EXPIRED: "The checkout session expired. Try again to create a new one.",
  CHECKOUT_SESSION_UNAVAILABLE: "A checkout session could not be created. Try again.",
  PAYMENT_GATEWAY_ERROR: "Stripe could not create the checkout session. Try again shortly.",
  PAYMENT_GATEWAY_MISMATCH: "Stripe returned a session that does not match this payment. Try again.",
  PAYMENT_GATEWAY_UNAVAILABLE: "Online payment is not configured on the server.",
};

export function payLinkErrorMessage(err: unknown): string {
  const e = getApiError(err);
  if (e.code && PAY_LINK_MESSAGES[e.code]) return PAY_LINK_MESSAGES[e.code];
  if (e.status === 400) return "The payment request was invalid. Try again.";
  if (e.status === 502 || e.status === 503) return "Online payment is unavailable right now.";
  return e.message;
}

/** Friendly text for invoice action errors that the shared map does not cover. */
const INVOICE_MESSAGES: Record<string, string> = {
  INVOICE_NOT_FOUND: "This invoice no longer exists.",
  INVOICE_NOT_ISSUED: "The PDF is available once the invoice is issued.",
  INVOICE_NOT_SENDABLE: "Draft and void invoices cannot be sent.",
  INVOICE_NOT_VOIDABLE: "Only open or overdue invoices with nothing paid can be voided.",
  EMAIL_FAILED: "The email could not be sent. Try again shortly.",
};

/** Wrap an error so shared toasts (which read `.message` of plain Errors) show our text. */
export function friendlyInvoiceError(err: unknown): unknown {
  const e = getApiError(err);
  if (e.code && INVOICE_MESSAGES[e.code]) return new Error(INVOICE_MESSAGES[e.code]);
  return err;
}
