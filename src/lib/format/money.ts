const currencyLocales: Record<string, string> = {
  BDT: "en-BD",
  USD: "en-US",
  EUR: "en-IE",
  GBP: "en-GB",
  INR: "en-IN",
};

export function formatMoney(
  value: string | number | null | undefined,
  currency = "BDT",
  options: { compact?: boolean } = {},
): string {
  if (value === null || value === undefined || value === "") return "—";
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return String(value);

  try {
    return new Intl.NumberFormat(currencyLocales[currency] ?? "en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: options.compact ? 0 : 2,
      maximumFractionDigits: options.compact ? 0 : 2,
      notation: options.compact ? "compact" : "standard",
    }).format(numeric);
  } catch {
    return `${currency} ${numeric.toFixed(2)}`;
  }
}

/** Parse a decimal money string to integer minor units without floating arithmetic. */
export function moneyToMinorUnits(value: string): number {
  const normalized = value.trim().replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    throw new Error("Invalid money value");
  }
  const [whole, fraction = ""] = normalized.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0").slice(0, 2));
}

export function minorUnitsToMoney(minor: number): string {
  const sign = minor < 0 ? "-" : "";
  const absolute = Math.abs(minor);
  return `${sign}${Math.floor(absolute / 100)}.${String(absolute % 100).padStart(2, "0")}`;
}

export function remainingAmount(
  total: string,
  amountPaid: string,
): string {
  try {
    return minorUnitsToMoney(
      Math.max(0, moneyToMinorUnits(total) - moneyToMinorUnits(amountPaid)),
    );
  } catch {
    return total;
  }
}

export function formatPlainAmount(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "";
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return String(value);
  return numeric.toFixed(2);
}
