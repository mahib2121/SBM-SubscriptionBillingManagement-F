import type { InvitationStatus, IsoDateString, MerchantRole } from "@/types/api";

/**
 * Invitation accept types (plan 6.3). `GET /invitations/:token` and `POST /invitations/accept` are
 * not in apiendpoint.md yet ("Accept invitation" under "Not reachable yet"). The shape follows the
 * invitation object returned by POST /members plus the merchant and inviter needed for the page.
 */
export interface PublicInvitation {
  email: string | null;
  role: MerchantRole;
  status: InvitationStatus;
  expiresAt: IsoDateString | null;
  merchant: { id: string | null; name: string };
  inviter: { name: string | null; email: string | null };
}

/** POST /invitations/accept { token }. Only `merchantId` is relied on; it may be missing. */
export interface AcceptInvitationResult {
  merchantId: string | null;
  role: MerchantRole | null;
}
