import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100, "At most 100 characters"),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "At least 8 characters").max(72, "At most 72 characters"),
  phone: z
    .string()
    .trim()
    .max(20, "At most 20 characters")
    .refine((v) => v === "" || v.length >= 5, "At least 5 characters")
    .optional(),
});
export type RegisterInput = z.infer<typeof registerSchema>;
