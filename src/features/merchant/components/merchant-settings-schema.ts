import { z } from "zod";

import type { Merchant, UpdateMerchantInput } from "../types";

/** Form values are all strings; empty optional strings become null on submit. PATCH /merchant rules. */
const optional = (max: number) => z.string().trim().max(max, `At most ${max} characters`);

export const merchantSettingsSchema = z.object({
  name: z.string().trim().min(1, "Enter the business name").max(200, "At most 200 characters"),
  email: optional(254).refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address"),
  phone: optional(30),
  address: optional(500),
  logoUrl: optional(500).refine((v) => v === "" || z.url().safeParse(v).success, "Enter a valid URL"),
  vatNumber: optional(80),
  defaultCurrency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, "Use a 3-letter currency code"),
  timezone: z.string().trim().min(1, "Pick a timezone").max(100, "At most 100 characters"),
  vatRate: z
    .string()
    .trim()
    .regex(/^\d{1,3}(\.\d{1,2})?$/, "A percentage with at most 2 decimals")
    .refine((v) => Number(v) >= 0 && Number(v) <= 100, "Between 0 and 100"),
  invoicePrefix: z.string().trim().min(1, "Enter a prefix").max(20, "At most 20 characters"),
  invoiceDueDays: z
    .string()
    .trim()
    .regex(/^\d+$/, "A whole number of days")
    .refine((v) => Number(v) >= 0 && Number(v) <= 365, "Between 0 and 365"),
});

export type MerchantSettingsValues = z.input<typeof merchantSettingsSchema>;
export type MerchantSettingsField = keyof MerchantSettingsValues;

export const MERCHANT_SETTINGS_FIELDS = Object.keys(merchantSettingsSchema.shape) as MerchantSettingsField[];

export function toFormValues(m: Merchant): MerchantSettingsValues {
  return {
    name: m.name ?? "",
    email: m.email ?? "",
    phone: m.phone ?? "",
    address: m.address ?? "",
    logoUrl: m.logoUrl ?? "",
    vatNumber: m.vatNumber ?? "",
    defaultCurrency: m.defaultCurrency ?? "",
    timezone: m.timezone ?? "",
    vatRate: m.vatRate ?? "0",
    invoicePrefix: m.invoicePrefix ?? "",
    invoiceDueDays: String(m.invoiceDueDays ?? 7),
  };
}

const NULLABLE = new Set<MerchantSettingsField>(["email", "phone", "address", "logoUrl", "vatNumber"]);

/** Build a PATCH body with only the changed fields, in the types the API expects. */
export function toPatchBody(values: MerchantSettingsValues, initial: MerchantSettingsValues): UpdateMerchantInput {
  const body: Record<string, unknown> = {};
  for (const key of MERCHANT_SETTINGS_FIELDS) {
    const v = values[key].trim();
    if (v === initial[key].trim()) continue;
    if (NULLABLE.has(key)) body[key] = v === "" ? null : v;
    else if (key === "invoiceDueDays") body[key] = Number(v);
    else if (key === "defaultCurrency" || key === "invoicePrefix") body[key] = v.toUpperCase();
    else body[key] = v;
  }
  return body as UpdateMerchantInput;
}
