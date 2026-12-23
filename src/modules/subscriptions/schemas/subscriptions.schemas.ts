import { z } from "zod";

export const createSubscriptionSchema = z.object({
  customerId: z.string().trim().min(1, "Select a customer"),
  planId: z.string().trim().min(1, "Select a plan"),
  startDate: z
    .string()
    .trim()
    .min(1, "Start date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid start date"),
  skipTrial: z.boolean(),
});

export type CreateSubscriptionFormValues = z.infer<typeof createSubscriptionSchema>;
