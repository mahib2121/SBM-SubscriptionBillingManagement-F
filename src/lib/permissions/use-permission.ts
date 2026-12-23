"use client";

import { useMerchant } from "@/providers/merchant-provider";
import { can, type Capability } from "@/lib/permissions/capabilities";

export function usePermission() {
  const { role } = useMerchant();
  return {
    role,
    can: (capability: Capability) => can(role, capability),
  };
}
