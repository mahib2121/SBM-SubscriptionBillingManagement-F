import { z } from "zod";

import { BILLING_INTERVALS } from "@/types/api";

const MONEY_RE = /^\d{1,10}(\.\d{1,2})?$/;

/** "2500" → "2500.00", "12.5" → "12.50". String-only; no float math. Assumes MONEY_RE passed. */
export function toMoneyString(value: string): string {
  const v = value.trim();
  const [whole, frac = ""] = v.split(".");
  const w = whole.replace(/^0+(?=\d)/, "");
  return `${w}.${frac.padEnd(2, "0")}`;
}

const intString = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${label} must be a whole number`)
    .refine((v) => Number(v) >= min && Number(v) <= max, `${label} must be between ${min} and ${max}`);

const positiveMoney = z
  .string()
  .trim()
  .regex(MONEY_RE, "Enter an amount with at most 2 decimals, e.g. 2500 or 2500.00")
  .refine((v) => /[1-9]/.test(v), "Amount must be more than 0");

const nonNegativeMoney = z
  .string()
  .trim()
  .regex(MONEY_RE, "Enter an amount with at most 2 decimals, e.g. 0 or 500.00");

const name = z.string().trim().min(1, "Enter a plan name").max(200, "At most 200 characters");
const trialDays = intString("Trial days", 0, 365);

/** POST /plans. Number fields stay strings in the form and are converted on submit. */
export const createPlanSchema = z.object({
  productId: z.string().min(1, "Pick a product"),
  name,
  amount: positiveMoney,
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, "Use a 3-letter currency code, e.g. BDT"),
  interval: z.enum(BILLING_INTERVALS),
  intervalCount: intString("Interval count", 1, 12),
  trialDays,
  setupFee: nonNegativeMoney,
});
export type CreatePlanFormValues = z.infer<typeof createPlanSchema>;

/** PATCH /plans/:id: name, amount, trialDays, setupFee only. */
export const updatePlanSchema = z.object({
  name,
  amount: positiveMoney,
  trialDays,
  setupFee: nonNegativeMoney,
});
export type UpdatePlanFormValues = z.infer<typeof updatePlanSchema>;
