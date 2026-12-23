import { z } from "zod";

export const inviteMemberSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  role: z.enum(["OWNER", "ADMIN"]),
});

export type InviteMemberFormValues = z.infer<typeof inviteMemberSchema>;
