import { z } from "zod";

/** POST /subscriptions form. `startDate` is a date-only input in the merchant's timezone. */
export const newSubscriptionSchema = z.object({
  customerId: z.string().min(1, "Pick a customer"),
  planId: z.string().min(1, "Pick a plan"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a start date"),
  skipTrial: z.boolean(),
});
export type NewSubscriptionValues = z.infer<typeof newSubscriptionSchema>;

/** POST /subscriptions/:id/cancel form. */
export const cancelSubscriptionSchema = z.object({
  when: z.enum(["period_end", "immediately"]),
  reason: z.string().trim().max(500, "At most 500 characters"),
});
export type CancelSubscriptionValues = z.infer<typeof cancelSubscriptionSchema>;

/** POST /subscriptions/:id/change-plan form. */
export const changePlanSchema = z.object({
  planId: z.string().min(1, "Pick a plan"),
});
export type ChangePlanValues = z.infer<typeof changePlanSchema>;
