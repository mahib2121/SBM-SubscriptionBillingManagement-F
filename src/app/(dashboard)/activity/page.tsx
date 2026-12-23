import { Suspense } from "react";
import type { Metadata } from "next";
import { ActivityPageContent } from "@/modules/activity/components/activity-page-content";
import { DataTablePageSkeleton } from "@/components/shared/page-skeleton";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Activity" };

export default function ActivityPage() {
  return (
    <RequirePermission capability="activity.view">
      <Suspense fallback={<DataTablePageSkeleton />}>
        <ActivityPageContent />
      </Suspense>
    </RequirePermission>
  );
}
