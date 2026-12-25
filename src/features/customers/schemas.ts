import { z } from "zod";

import type { Customer, CustomerInput } from "./types";

const optionalText = (max: number) => z.string().trim().max(max, `At most ${max} characters`);

/** Mirrors POST /customers rules. Optional fields are strings in the form; "" is sent as null. */
export const customerSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(160, "At most 160 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Enter an email address")
    .max(254, "At most 254 characters")
    .pipe(z.email("Enter a valid email address")),
  phone: optionalText(30),
  company: optionalText(160),
  billingAddress: optionalText(500),
  vatNumber: optionalText(80),
});
export type CustomerFormValues = z.infer<typeof customerSchema>;

export const emptyCustomerValues: CustomerFormValues = {
  name: "",
  email: "",
  phone: "",
  company: "",
  billingAddress: "",
  vatNumber: "",
};

export function customerToFormValues(c: Customer): CustomerFormValues {
  return {
    name: c.name,
    email: c.email,
    phone: c.phone ?? "",
    company: c.company ?? "",
    billingAddress: c.billingAddress ?? "",
    vatNumber: c.vatNumber ?? "",
  };
}

const nullIfEmpty = (v: string | undefined) => (v && v.trim() ? v.trim() : null);

export function formValuesToCustomerInput(v: CustomerFormValues): CustomerInput {
  return {
    name: v.name.trim(),
    email: v.email.trim(),
    phone: nullIfEmpty(v.phone),
    company: nullIfEmpty(v.company),
    billingAddress: nullIfEmpty(v.billingAddress),
    vatNumber: nullIfEmpty(v.vatNumber),
  };
}

/** Only the fields that changed, for PATCH /customers/:id (which needs at least one field). */
export function diffCustomerInput(before: Customer, after: CustomerInput): Partial<CustomerInput> {
  const out: Partial<CustomerInput> = {};
  (Object.keys(after) as (keyof CustomerInput)[]).forEach((k) => {
    const prev = before[k] ?? null;
    if (after[k] !== prev) (out as Record<string, unknown>)[k] = after[k];
  });
  return out;
}
