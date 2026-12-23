import { Suspense } from "react";
import type { Metadata } from "next";
import { SubscriptionsPageContent } from "@/modules/subscriptions/components/subscriptions-page-content";
import { DataTablePageSkeleton } from "@/components/shared/page-skeleton";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Subscriptions" };

export default function SubscriptionsPage() {
  return (
    <RequirePermission capability="subscriptions.view">
      <Suspense fallback={<DataTablePageSkeleton />}>
        <SubscriptionsPageContent />
      </Suspense>
    </RequirePermission>
  );
}
