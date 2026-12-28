import { INVOICE_STATUSES, type InvoiceStatus } from "@/types/api";

import type { PayCheckoutResult, PayInvoice, PayLineItem } from "./types";

/**
 * The pay endpoints are not documented yet, so read their responses defensively:
 * accept the `{ success, data }` envelope or a bare object, and either a nested `merchant`
 * object or flat `merchantName` / `merchantLogoUrl` / `merchantEmail` fields.
 * No arithmetic on money: values are passed through as strings.
 */

type Obj = Record<string, unknown>;

function isObj(v: unknown): v is Obj {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function str(v: unknown): string | null {
  if (typeof v === "string" && v !== "") return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return null;
}

function money(v: unknown, fallback = "0.00"): string {
  return str(v) ?? fallback;
}

function bool(v: unknown): boolean | null {
  return typeof v === "boolean" ? v : null;
}

/** Strip the `{ success, data }` envelope if present. */
export function unwrapBody(body: unknown): unknown {
  if (isObj(body) && "data" in body && ("success" in body || "statusCode" in body)) return body.data;
  return body;
}

function lineItem(v: unknown): PayLineItem | null {
  if (!isObj(v)) return null;
  return {
    description: str(v.description) ?? "",
    quantity: typeof v.quantity === "number" ? v.quantity : Number(v.quantity ?? 1) || 1,
    unitAmount: money(v.unitAmount ?? v.amount),
    amount: money(v.amount),
  };
}

function status(v: unknown): InvoiceStatus {
  const s = typeof v === "string" ? v.toUpperCase() : "";
  return (INVOICE_STATUSES as readonly string[]).includes(s) ? (s as InvoiceStatus) : "OPEN";
}

/** Map a `GET /pay/:token` body to `PayInvoice`. Returns null if it doesn't look like an invoice. */
export function normalizePayInvoice(body: unknown): PayInvoice | null {
  const raw = unwrapBody(body);
  if (!isObj(raw)) return null;
  // Tolerate the v1 nested shape `{ invoice: {...}, payable }` as well.
  const inv: Obj = isObj(raw.invoice) ? { ...raw, ...raw.invoice } : raw;
  if (!str(inv.number) && !str(inv.total)) return null;

  const m: Obj = isObj(inv.merchant) ? inv.merchant : {};
  const p: Obj = isObj(inv.payment) ? inv.payment : {};
  const total = money(inv.total);
  const amountPaid = money(inv.amountPaid);

  return {
    payToken: str(inv.payToken),
    number: str(inv.number) ?? str(inv.invoiceNumber) ?? "",
    status: status(inv.status),
    currency: str(inv.currency) ?? str(m.defaultCurrency) ?? "BDT",
    periodStart: str(inv.periodStart),
    periodEnd: str(inv.periodEnd),
    issuedAt: str(inv.issuedAt),
    dueDate: str(inv.dueDate),
    paidAt: str(inv.paidAt) ?? str(p.paidAt),
    voidedAt: str(inv.voidedAt),
    subtotal: money(inv.subtotal, total),
    vatRate: str(inv.vatRate),
    vatAmount: money(inv.vatAmount),
    total,
    amountPaid,
    // amountDue is computed by the API; if it is missing we show "–" rather than subtract floats.
    amountDue: money(inv.amountDue, ""),
    billToName: str(inv.billToName),
    billToCompany: str(inv.billToCompany),
    lineItems: Array.isArray(inv.lineItems)
      ? inv.lineItems.map(lineItem).filter((li): li is PayLineItem => li !== null)
      : [],
    merchant: {
      name: str(m.name) ?? str(inv.merchantName) ?? "Merchant",
      logoUrl: str(m.logoUrl) ?? str(m.logo) ?? str(inv.merchantLogoUrl),
      email: str(m.email) ?? str(m.supportEmail) ?? str(inv.merchantEmail),
      timezone: str(m.timezone) ?? str(inv.timezone),
    },
    canPay: bool(inv.canPay) ?? bool(inv.payable) ?? false,
    onlinePaymentEnabled: bool(inv.onlinePaymentEnabled) ?? bool(inv.gatewayEnabled),
    paymentReference: str(p.gatewayTxnId) ?? str(p.id),
  };
}

/** Map a `POST /pay/:token/checkout` body. Accepts `{ redirectUrl }` or `{ checkout: { redirectUrl } }`. */
export function normalizeCheckout(body: unknown): PayCheckoutResult | null {
  const raw = unwrapBody(body);
  if (!isObj(raw)) return null;
  const c: Obj = isObj(raw.checkout) ? raw.checkout : raw;
  const redirectUrl = str(c.redirectUrl) ?? str(c.url);
  if (!redirectUrl) return null;
  return { redirectUrl, sessionId: str(c.sessionId) };
}

/** Statuses where something can still be owed. */
export const PAYABLE_STATUSES: readonly InvoiceStatus[] = ["OPEN", "PARTIALLY_PAID", "OVERDUE"];
