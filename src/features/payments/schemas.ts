import { z } from "zod";

import { MANUAL_PAYMENT_METHODS } from "@/types/api";

import { fromCents, isAmountString, toCents } from "./money";

/**
 * Record payment form (plan 5.4, design doc §7.4).
 * Built per dialog open because the limits depend on the invoice and today's date.
 * `maxAmount` is the invoice's amountDue; `today` is YYYY-MM-DD in the merchant timezone.
 */
export function recordPaymentSchema(maxAmount: string, today: string) {
  const maxCents = toCents(maxAmount);
  return z.object({
    amount: z
      .string()
      .trim()
      .min(1, "Enter an amount")
      .refine(isAmountString, "A positive amount with at most 2 decimals")
      .refine((v) => {
        const c = toCents(v);
        return c !== null && c > BigInt(0);
      }, "Amount must be more than 0")
      .refine((v) => {
        const c = toCents(v);
        return c === null || maxCents === null || c <= maxCents;
      }, `Amount cannot be more than what is owed (${maxCents === null ? maxAmount : fromCents(maxCents)})`)
      .transform((v) => fromCents(toCents(v) as bigint)),
    method: z.enum(MANUAL_PAYMENT_METHODS, { message: "Pick a method" }),
    reference: z.string().trim().max(255, "At most 255 characters"),
    note: z.string().trim().max(1000, "At most 1000 characters"),
    paidAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date")
      .refine((v) => v <= today, "The paid date cannot be in the future"),
  });
}

export type RecordPaymentSchema = ReturnType<typeof recordPaymentSchema>;
export type RecordPaymentFormInput = z.input<RecordPaymentSchema>;
export type RecordPaymentFormValues = z.output<RecordPaymentSchema>;
