import { z } from "zod";

export const merchantSettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Business name is required")
    .max(120, "Business name must be 120 characters or fewer"),
  email: z
    .string()
    .trim()
    .max(160, "Email is too long")
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .optional()
    .or(z.literal("")),
  address: z
    .string()
    .trim()
    .max(500, "Address must be 500 characters or fewer")
    .optional()
    .or(z.literal("")),
  logoUrl: z
    .string()
    .trim()
    .max(500, "Logo URL must be 500 characters or fewer")
    .url("Enter a valid URL starting with http:// or https://")
    .optional()
    .or(z.literal("")),
  vatNumber: z
    .string()
    .trim()
    .max(60, "VAT number must be 60 characters or fewer")
    .optional()
    .or(z.literal("")),
  defaultCurrency: z.enum(["BDT", "USD"]),
  timezone: z.string().trim().min(1, "Select a timezone"),
  vatRate: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a VAT rate between 0 and 100 with up to 2 decimals")
    .refine((value) => Number(value) <= 100, "VAT rate cannot exceed 100%"),
  invoicePrefix: z
    .string()
    .trim()
    .min(1, "Invoice prefix is required")
    .max(12, "Invoice prefix must be 12 characters or fewer")
    .regex(/^[A-Za-z0-9-]+$/, "Use letters, numbers and dashes only"),
  invoiceDueDays: z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a whole number of days")
    .refine(
      (value) => Number(value) >= 0 && Number(value) <= 365,
      "Due days must be between 0 and 365",
    ),
});

export type MerchantSettingsFormValues = z.infer<typeof merchantSettingsSchema>;
