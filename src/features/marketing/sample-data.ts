/**
 * Fixed sample data for the home page pictures. Amounts are display strings, never calculated
 * (UI_REDESIGN.md 3.3), and they go through formatMoney so they look exactly like the app.
 */
export const SAMPLE = {
  customer: "Karim Traders",
  plan: "Pro Monthly",
  currency: "BDT",
  price: "2500.00",
  vatRate: "15%",
  vat: "375.00",
  total: "2875.00",
  trialDays: 14,
  invoiceNumber: "LDG-2026-0042",
  issued: "1 Dec 2026",
  due: "8 Dec 2026",
  period: "1 Dec – 31 Dec 2026",
  mrrBefore: "36400.00",
  mrrAfter: "38900.00",
} as const;

/** The hero's customer register: one status per month, null before the customer joined. */
export const REGISTER_MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export const REGISTER: ReadonlyArray<{
  customer: string;
  plan: string;
  months: ReadonlyArray<string | null>;
  owes: string;
}> = [
  { customer: "Karim Traders", plan: "Pro Monthly", months: ["PAID", "PAID", "PAID", "PAID", "PAID", "PAID"], owes: "0.00" },
  { customer: "Meghna Clinic", plan: "POS Monthly", months: ["PAID", "PAID", "PAID", "PAID", "PAID", "OVERDUE"], owes: "4025.00" },
  { customer: "Sundarban Foods", plan: "Basic Monthly", months: [null, null, "PAID", "PAID", "PAID", "OPEN"], owes: "1380.00" },
  { customer: "Padma Coaching", plan: "Pro Monthly", months: ["PAID", "PAID", "PAID", "PAID", "PAUSED", "PAID"], owes: "0.00" },
];

export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** Twelve months of sample MRR, in thousands, for the small line charts. */
export const MRR_SERIES = [
  18.2, 19.1, 20.4, 21.0, 22.6, 24.1, 27.5, 30.2, 32.8, 34.1, 36.4, 38.9,
];

/** SVG path for a series inside a width × height box, with a little vertical padding. */
export function linePath(
  series: readonly number[],
  width: number,
  height: number,
  pad = 4,
) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const step = width / (series.length - 1);
  return series
    .map((v, i) => {
      const x = i * step;
      const y = pad + (1 - (v - min) / (max - min)) * (height - pad * 2);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

export const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing" },
  { href: "#questions", label: "Questions" },
] as const;
