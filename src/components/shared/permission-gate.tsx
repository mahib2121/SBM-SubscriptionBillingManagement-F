"use client";

import type { ReactNode } from "react";
import { ShieldAlert } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { usePermission } from "@/lib/permissions/use-permission";
import type { Capability } from "@/lib/permissions/capabilities";

export function PermissionGate({
  capability,
  children,
  fallback = null,
}: {
  capability: Capability;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { can } = usePermission();
  return can(capability) ? <>{children}</> : <>{fallback}</>;
}

export function RequirePermission({
  capability,
  children,
}: {
  capability: Capability;
  children: ReactNode;
}) {
  const { can } = usePermission();
  if (!can(capability)) {
    return (
      <div className="rounded-xl border bg-card">
        <EmptyState
          icon={<ShieldAlert />}
          title="You do not have access to this page"
          description="This area is restricted for your role. Contact the merchant owner if you believe you should have access."
        />
      </div>
    );
  }
  return <>{children}</>;
}
