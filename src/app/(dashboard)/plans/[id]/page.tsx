import type { Metadata } from "next";
import { PlanDetail } from "@/modules/plans/components/plan-detail";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Plan details" };

export default function PlanDetailPage() {
  return (
    <RequirePermission capability="plans.view">
      <PlanDetail />
    </RequirePermission>
  );
}
