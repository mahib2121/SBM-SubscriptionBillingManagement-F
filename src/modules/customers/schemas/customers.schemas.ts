import { z } from "zod";

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Customer name is required")
    .max(120, "Customer name must be 120 characters or fewer"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  phone: z.string().trim().max(30, "Phone number is too long").optional().or(z.literal("")),
  company: z
    .string()
    .trim()
    .max(120, "Company name must be 120 characters or fewer")
    .optional()
    .or(z.literal("")),
  billingAddress: z
    .string()
    .trim()
    .max(500, "Billing address must be 500 characters or fewer")
    .optional()
    .or(z.literal("")),
  vatNumber: z
    .string()
    .trim()
    .max(60, "VAT number must be 60 characters or fewer")
    .optional()
    .or(z.literal("")),
});

export type CustomerFormValues = z.infer<typeof customerSchema>;
