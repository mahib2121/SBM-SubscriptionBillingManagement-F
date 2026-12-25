import type { InvitationStatus, IsoDateString, MerchantRole } from "@/types/api";

/** Member object (apiendpoint.md → Team members). `id` is the membership id. */
export interface Member {
  id: string;
  userId: string;
  role: MerchantRole;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    lastLoginAt: IsoDateString | null;
  };
}

/** POST /members response. The token is never returned. */
export interface Invitation {
  id: string;
  merchantId: string;
  email: string;
  role: MerchantRole;
  status: InvitationStatus;
  invitedById: string;
  expiresAt: IsoDateString;
  createdAt: IsoDateString;
}

export interface MemberFilters {
  page?: number;
  limit?: number;
  search?: string;
  role?: MerchantRole;
}
