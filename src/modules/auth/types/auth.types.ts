import type { Role } from "@/lib/permissions/capabilities";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  platformRole?: "USER" | "PLATFORM_ADMIN";
  emailVerified?: string | null;
  lastLoginAt?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MerchantMembership {
  id: string;
  role: Role;
  merchant: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
  };
}

export interface AuthUser extends User {
  memberships: MerchantMembership[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AuthTokensResponse {
  user?: User;
  accessToken: string;
  refreshToken?: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
}
