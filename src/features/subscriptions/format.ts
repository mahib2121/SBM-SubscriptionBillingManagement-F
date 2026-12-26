import { addDays, addMonths, addWeeks, addYears, format } from "date-fns";

import { formatIntervalShort, formatMoney } from "@/lib/format";
import type { BillingInterval } from "@/types/api";

import type { PlanOption } from "./types";

/** "Pro Monthly · BDT 2,500.00 / month · 14-day trial" */
export function planOptionLabel(p: PlanOption): string {
  const parts = [p.name, `${formatMoney(p.amount, p.currency)} ${formatIntervalShort(p.intervalCount, p.interval)}`];
  if (p.trialDays > 0) parts.push(`${p.trialDays}-day trial`);
  return parts.join(" · ");
}

// ---- Calendar dates (YYYY-MM-DD), for the summary box only ------------------

function parseDateOnly(d: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/** "3 Jan 2027" for a YYYY-MM-DD string. */
export function formatDateOnly(d: string): string {
  const date = parseDateOnly(d);
  return date ? format(date, "d MMM yyyy") : d;
}

export function addDaysDateOnly(d: string, days: number): string {
  const date = parseDateOnly(d);
  return date ? format(addDays(date, days), "yyyy-MM-dd") : d;
}

/** Start + one billing interval; month ends clamp like the API's anchor rule (31 Jan + 1 month = 28/29 Feb). */
export function addIntervalDateOnly(d: string, interval: BillingInterval, count: number): string {
  const date = parseDateOnly(d);
  if (!date) return d;
  const n = count > 0 ? count : 1;
  const next =
    interval === "DAY"
      ? addDays(date, n)
      : interval === "WEEK"
        ? addWeeks(date, n)
        : interval === "MONTH"
          ? addMonths(date, n)
          : addYears(date, n);
  return format(next, "yyyy-MM-dd");
}

// ---- Exact money math in integer cents (display-only estimates) -----------

// BigInt() calls instead of literals: tsconfig targets ES2017.
const B0 = BigInt(0);
const B100 = BigInt(100);
const B5000 = BigInt(5000);
const B10000 = BigInt(10000);

const MONEY_RE = /^(\d+)(?:\.(\d{1,2}))?$/;

/** "2500.00" → 250000. Returns null for anything unexpected. */
export function toCents(amount: string | null | undefined): bigint | null {
  const m = amount ? MONEY_RE.exec(amount.trim()) : null;
  if (!m) return null;
  return BigInt(m[1]) * B100 + BigInt((m[2] ?? "0").padEnd(2, "0"));
}

/** 287500 → "2875.00" */
export function fromCents(cents: bigint): string {
  const whole = cents / B100;
  const frac = (cents % B100).toString().padStart(2, "0");
  return `${whole}.${frac}`;
}

/**
 * Estimated first invoice: (amount + setupFee) plus VAT at the merchant's rate, rounded half up
 * to 2 decimals, the same rule the API documents for invoices. Null if any input is unusable.
 */
export function estimateFirstInvoice(amount: string, setupFee: string | undefined, vatRate: string | undefined) {
  const a = toCents(amount);
  const s = toCents(setupFee ?? "0.00") ?? B0;
  const rate = toCents(vatRate); // "15.00" → 1500 (basis points)
  if (a === null || rate === null) return null;
  const subtotal = a + s;
  const vat = (subtotal * rate + B5000) / B10000;
  return { subtotal: fromCents(subtotal), vat: fromCents(vat), total: fromCents(subtotal + vat) };
}
