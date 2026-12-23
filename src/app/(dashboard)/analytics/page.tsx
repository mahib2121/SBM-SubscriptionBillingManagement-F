import type { Metadata } from "next";
import { AnalyticsPageContent } from "@/modules/analytics/components/analytics-page-content";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return (
    <RequirePermission capability="analytics.view">
      <AnalyticsPageContent />
    </RequirePermission>
  );
}
