import { z } from "zod";

const moneyString = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount with up to 2 decimals")
  .max(16, "Amount is too large");

const wholeNumberString = z
  .string()
  .trim()
  .regex(/^\d+$/, "Enter a whole number");

export const planSchema = z.object({
  productId: z.string().min(1, "Select a product"),
  name: z
    .string()
    .trim()
    .min(1, "Plan name is required")
    .max(100, "Plan name must be 100 characters or fewer"),
  amount: moneyString.refine(
    (value) => !/^0+(\.0+)?$/.test(value),
    "Price must be greater than zero",
  ),
  currency: z.enum(["BDT", "USD"]),
  interval: z.enum(["DAY", "WEEK", "MONTH", "YEAR"]),
  intervalCount: wholeNumberString.refine(
    (value) => Number(value) >= 1 && Number(value) <= 365,
    "Interval count must be between 1 and 365",
  ),
  trialDays: wholeNumberString.refine(
    (value) => Number(value) <= 365,
    "Trial days must be between 0 and 365",
  ),
  setupFee: moneyString,
});

export type PlanFormValues = z.infer<typeof planSchema>;
