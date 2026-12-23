import { z } from "zod";
import { moneyToMinorUnits } from "@/lib/format/money";

export const recordPaymentSchema = z
  .object({
    amount: z
      .string()
      .trim()
      .min(1, "Amount is required")
      .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount with up to 2 decimals")
      .max(16, "Amount is too large"),
    method: z.enum(["BANK_TRANSFER", "CASH", "CHEQUE"]),
    reference: z
      .string()
      .trim()
      .max(120, "Reference must be 120 characters or fewer")
      .optional()
      .or(z.literal("")),
    note: z
      .string()
      .trim()
      .max(500, "Note must be 500 characters or fewer")
      .optional()
      .or(z.literal("")),
    paidAt: z
      .string()
      .regex(/^$|^\d{4}-\d{2}-\d{2}$/, "Enter a valid date")
      .optional()
      .or(z.literal("")),
  })
  .superRefine((values, context) => {
    try {
      const amount = moneyToMinorUnits(values.amount);
      if (amount <= 0) {
        context.addIssue({
          code: "custom",
          path: ["amount"],
          message: "Amount must be greater than zero",
        });
      }
    } catch {
      context.addIssue({
        code: "custom",
        path: ["amount"],
        message: "Enter a valid amount",
      });
    }
  });

export type RecordPaymentFormValues = z.infer<typeof recordPaymentSchema>;
