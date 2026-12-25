"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";

import { useArchivePlan } from "../hooks";

export function ArchivePlanDialog({
  planId,
  planName,
  activeSubscriptions,
  trigger,
}: {
  planId: string;
  planName: string;
  activeSubscriptions?: number;
  trigger: React.ReactNode;
}) {
  const archive = useArchivePlan(planId);
  const subs =
    activeSubscriptions && activeSubscriptions > 0
      ? ` Its ${activeSubscriptions} active subscription${activeSubscriptions === 1 ? "" : "s"} keep renewing at their current price.`
      : " Existing subscriptions on it keep renewing.";
  return (
    <ConfirmDialog
      trigger={trigger}
      title={`Archive "${planName}"?`}
      description={`No new subscriptions can start on this plan.${subs} This cannot be undone.`}
      destructive
      confirmLabel="Archive plan"
      onConfirm={() => archive.mutateAsync()}
    />
  );
}
