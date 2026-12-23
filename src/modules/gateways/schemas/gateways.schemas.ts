import { z } from "zod";

export const gatewayConfigSchema = z.object({
  storeId: z
    .string()
    .trim()
    .min(1, "Store ID is required")
    .max(160, "Store ID is too long"),
  storePassword: z
    .string()
    .max(240, "Store password is too long")
    .optional()
    .or(z.literal("")),
  isSandbox: z.boolean(),
  isActive: z.boolean(),
});

export type GatewayConfigFormValues = z.infer<typeof gatewayConfigSchema>;
