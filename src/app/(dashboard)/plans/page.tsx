import { Suspense } from "react";
import type { Metadata } from "next";
import { PlansPageContent } from "@/modules/plans/components/plans-page-content";
import { DataTablePageSkeleton } from "@/components/shared/page-skeleton";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Plans" };

export default function PlansPage() {
  return (
    <RequirePermission capability="plans.view">
      <Suspense fallback={<DataTablePageSkeleton />}>
        <PlansPageContent />
      </Suspense>
    </RequirePermission>
  );
}
