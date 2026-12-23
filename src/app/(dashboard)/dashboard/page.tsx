import type { Metadata } from "next";
import { DashboardOverview } from "@/modules/dashboard/components/dashboard-overview";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Overview" };

export default function DashboardPage() {
  return (
    <RequirePermission capability="dashboard.view">
      <DashboardOverview />
    </RequirePermission>
  );
}
