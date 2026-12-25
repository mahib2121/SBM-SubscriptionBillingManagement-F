import { z } from "zod";

import { MERCHANT_ROLES } from "@/types/api";

/** POST /members body: email (valid, max 254) and role (default ADMIN). */
export const inviteMemberSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Enter an email address").max(254, "At most 254 characters").pipe(z.email("Enter a valid email address")),
  role: z.enum(MERCHANT_ROLES),
});
export type InviteMemberInput = z.output<typeof inviteMemberSchema>;
