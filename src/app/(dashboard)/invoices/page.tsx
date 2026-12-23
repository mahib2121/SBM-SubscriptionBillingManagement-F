import { Suspense } from "react";
import type { Metadata } from "next";
import { InvoicesPageContent } from "@/modules/invoices/components/invoices-page-content";
import { DataTablePageSkeleton } from "@/components/shared/page-skeleton";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Invoices" };

export default function InvoicesPage() {
  return (
    <RequirePermission capability="invoices.view">
      <Suspense fallback={<DataTablePageSkeleton />}>
        <InvoicesPageContent />
      </Suspense>
    </RequirePermission>
  );
}
