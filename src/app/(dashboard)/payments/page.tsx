import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentsPageContent } from "@/modules/payments/components/payments-page-content";
import { DataTablePageSkeleton } from "@/components/shared/page-skeleton";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <RequirePermission capability="payments.view">
      <Suspense fallback={<DataTablePageSkeleton />}>
        <PaymentsPageContent />
      </Suspense>
    </RequirePermission>
  );
}
