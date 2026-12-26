import { formatInTimeZone } from "date-fns-tz";

import type { BillingInterval } from "@/types/api";

export const DEFAULT_TIMEZONE = "Asia/Dhaka";
export const DEFAULT_CURRENCY = "BDT";

/**
 * Money arrives as a string ("2875.00"). Format it for display; never do arithmetic with floats.
 * `Number()` is used only to hand the value to Intl for display.
 */
export function formatMoney(amount: string | null | undefined, currency: string = DEFAULT_CURRENCY): string {
  if (amount === null || amount === undefined || amount === "") return "–";
  const n = Number(amount);
  if (!Number.isFinite(n)) return `${amount} ${currency}`;
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    // Unknown currency code: fall back to "2,875.00 XYZ".
    return `${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
  }
}

/** Format an ISO UTC string in the merchant's timezone (plan 7.2). */
export function formatDate(
  iso: string | Date | null | undefined,
  tz: string = DEFAULT_TIMEZONE,
  withTime = false,
): string {
  if (!iso) return "–";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "–";
  try {
    return formatInTimeZone(d, tz || DEFAULT_TIMEZONE, withTime ? "d MMM yyyy, h:mm a" : "d MMM yyyy");
  } catch {
    return formatInTimeZone(d, DEFAULT_TIMEZONE, withTime ? "d MMM yyyy, h:mm a" : "d MMM yyyy");
  }
}

/** "YYYY-MM-DD" for a date in the given timezone; used for date-only API inputs. */
export function toDateOnly(date: Date = new Date(), tz: string = DEFAULT_TIMEZONE): string {
  return formatInTimeZone(date, tz || DEFAULT_TIMEZONE, "yyyy-MM-dd");
}

const INTERVAL_WORD: Record<BillingInterval, string> = {
  DAY: "day",
  WEEK: "week",
  MONTH: "month",
  YEAR: "year",
};

/** formatInterval(1, "MONTH") → "every month"; formatInterval(3, "MONTH") → "every 3 months". */
export function formatInterval(count: number | null | undefined, interval: BillingInterval): string {
  const word = INTERVAL_WORD[interval] ?? interval.toLowerCase();
  const c = count && count > 0 ? count : 1;
  return c === 1 ? `every ${word}` : `every ${c} ${word}s`;
}

/** Short form for tables: "/ month", "/ 3 months". */
export function formatIntervalShort(count: number | null | undefined, interval: BillingInterval): string {
  const word = INTERVAL_WORD[interval] ?? interval.toLowerCase();
  const c = count && count > 0 ? count : 1;
  return c === 1 ? `/ ${word}` : `/ ${c} ${word}s`;
}

/** humanizeEnum("PAST_DUE") → "Past due". */
export function humanizeEnum(value: string | null | undefined): string {
  if (!value) return "";
  const lower = value.replace(/[_-]+/g, " ").trim().toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/** Initials for avatars: "Rahim Uddin" → "RU". */
export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join("") || "?";
}
