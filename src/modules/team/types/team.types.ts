import type { Role } from "@/lib/permissions/capabilities";

/** Roles the implemented backend understands. FINANCE and VIEWER are not accepted yet. */
export const BACKEND_ROLES = ["OWNER", "ADMIN"] as const;
export type BackendRole = (typeof BACKEND_ROLES)[number];

export interface TeamMemberUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  isActive?: boolean;
  lastLoginAt?: string | null;
}

export interface TeamMember {
  id: string;
  role: Role;
  user: TeamMemberUser;
  createdAt: string;
  updatedAt?: string;
}

export interface MemberListParams {
  page?: number;
  limit?: number;
}

export interface InviteMemberPayload {
  email: string;
  role: BackendRole;
}

export interface UpdateMemberRolePayload {
  role: BackendRole;
}
