import { z } from "zod";

export const CURRENCIES = ["BDT", "USD"] as const;

export const TIMEZONES = [
  "Asia/Dhaka",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Dubai",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Los_Angeles",
  "UTC",
] as const;

export const createMerchantSchema = z.object({
  name: z.string().trim().min(1, "Enter your business name").max(200, "At most 200 characters"),
  defaultCurrency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, "Use a 3-letter currency code"),
  timezone: z.string().trim().min(1, "Pick a timezone").max(100),
  vatRate: z
    .string()
    .trim()
    .regex(/^\d{1,3}(\.\d{1,2})?$/, "A percentage with at most 2 decimals")
    .refine((v) => Number(v) >= 0 && Number(v) <= 100, "Between 0 and 100"),
});
export type CreateMerchantInput = z.infer<typeof createMerchantSchema>;
