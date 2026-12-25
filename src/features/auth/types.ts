import type { IsoDateString, MerchantRole, PlatformRole } from "@/types/api";

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  platformRole: PlatformRole;
  emailVerified: IsoDateString | null;
  lastLoginAt: IsoDateString | null;
  isActive: boolean;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
  deletedAt: IsoDateString | null;
}

/** Merchant summary embedded in a membership (GET /auth/me). Use `useMerchant()` for full settings. */
export interface MembershipMerchant {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  // Not in the current API response; present only if the backend adds them.
  defaultCurrency?: string;
  timezone?: string;
  isSandbox?: boolean;
}

export interface Membership {
  id: string;
  role: MerchantRole;
  merchant: MembershipMerchant;
}

/** GET /auth/me */
export interface Me extends User {
  memberships: Membership[];
}

/** POST /auth/login and /auth/register. Tokens are also set as httpOnly cookies; ignore them. */
export interface AuthResult {
  user: User;
  accessToken: string;
  refreshToken: string;
}
