import { z } from "zod";

/** POST/PATCH /products: name 1–200, description ≤ 2000 (optional). */
export const productSchema = z.object({
  name: z.string().trim().min(1, "Enter a product name").max(200, "At most 200 characters"),
  description: z.string().trim().max(2000, "At most 2000 characters"),
});
export type ProductFormValues = z.infer<typeof productSchema>;
