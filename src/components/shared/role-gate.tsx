"use client";

import { useMerchantStore } from "@/stores/merchant-store";
import type { MerchantRole } from "@/types/api";

/** The current user's role in the selected merchant (null before the session loads). */
export function useRole(): MerchantRole | null {
  return useMerchantStore((s) => s.role);
}

/** True when the current role is in `allow`. */
export function useHasRole(allow: readonly MerchantRole[]): boolean {
  const role = useRole();
  return role !== null && allow.includes(role);
}

export interface RoleGateProps {
  allow: readonly MerchantRole[];
  children: React.ReactNode;
  /** Rendered when the role is not allowed. Default: nothing. */
  fallback?: React.ReactNode;
}

/**
 * Hides UI the role may not use. The API is still the real check (403 INSUFFICIENT_ROLE).
 * Example: <RoleGate allow={["OWNER"]}><Button>Invite</Button></RoleGate>
 */
export function RoleGate({ allow, children, fallback = null }: RoleGateProps) {
  const ok = useHasRole(allow);
  return <>{ok ? children : fallback}</>;
}
