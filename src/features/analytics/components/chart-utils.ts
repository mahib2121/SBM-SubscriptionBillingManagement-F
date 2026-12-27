const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12" → "Dec 26" (short) or "Dec 2026" (long). The API already uses the merchant's timezone. */
export function monthLabel(month: string, long = false): string {
  const [y, m] = month.split("-");
  const idx = Number(m) - 1;
  if (!y || !(idx >= 0 && idx < 12)) return month;
  return long ? `${MONTHS[idx]} ${y}` : `${MONTHS[idx]} ${y.slice(2)}`;
}

/** Axis ticks: full under 10,000, compact above (12K, 1.2M). Display only. */
export function compactTick(value: number): string {
  if (!Number.isFinite(value)) return "";
  const abs = Math.abs(value);
  if (abs < 10_000) return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

/** Money strings become numbers only to plot them. Never use the result for arithmetic. */
export function plotValue(amount: string | null | undefined): number {
  const n = Number(amount);
  return Number.isFinite(n) ? n : 0;
}

/** Shared Recharts styling: recessive dashed grid and crisp muted ticks. */
export const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 12 } as const;
export const GRID_STROKE = "var(--border)";
export const SERIES_COLOR = "var(--primary)";
export const MUTED_BAR_COLOR = "var(--chart-bar-muted)";
