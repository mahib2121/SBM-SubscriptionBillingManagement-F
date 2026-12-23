import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";

function toDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : parseISO(value);
  return isValid(date) ? date : null;
}

/** Date-only fields (YYYY-MM-DD) must not be shifted by a timezone conversion. */
export function isDateOnly(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function formatDate(
  value: string | Date | null | undefined,
  options: { fallback?: string; pattern?: string } = {},
): string {
  if (!value) return options.fallback ?? "—";
  if (typeof value === "string" && isDateOnly(value)) {
    const date = toDate(value);
    return date ? format(date, options.pattern ?? "dd MMM yyyy") : value;
  }
  const date = toDate(value);
  if (!date) return options.fallback ?? "—";
  return format(date, options.pattern ?? "dd MMM yyyy");
}

export function formatDateTime(
  value: string | Date | null | undefined,
  timezone = "Asia/Dhaka",
  options: { fallback?: string } = {},
): string {
  if (!value) return options.fallback ?? "—";
  const date = toDate(value);
  if (!date) return options.fallback ?? "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  } catch {
    return format(date, "dd MMM yyyy, HH:mm");
  }
}

export function formatLongDate(
  value: string | Date | null | undefined,
): string {
  return formatDate(value, { pattern: "dd MMMM yyyy" });
}

export function formatRelativeDate(
  value: string | Date | null | undefined,
): string {
  if (!value) return "—";
  const date = toDate(value);
  if (!date) return "—";
  return formatDistanceToNow(date, { addSuffix: true });
}

export function todayAsDateInput(): string {
  return new Date().toISOString().slice(0, 10);
}

export function toDateInputValue(value: string | null | undefined): string {
  if (!value) return "";
  if (isDateOnly(value)) return value;
  const date = toDate(value);
  return date ? format(date, "yyyy-MM-dd") : "";
}

export function monthLabel(value: string): string {
  if (/^\d{4}-\d{2}$/.test(value)) return format(parseISO(`${value}-01`), "MMM yyyy");
  return formatDate(value, { pattern: "MMM yyyy" });
}
