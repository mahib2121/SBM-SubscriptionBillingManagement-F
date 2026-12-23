import { Suspense } from "react";
import type { Metadata } from "next";
import { CustomersPageContent } from "@/modules/customers/components/customers-page-content";
import { DataTablePageSkeleton } from "@/components/shared/page-skeleton";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage() {
  return (
    <RequirePermission capability="customers.view">
      <Suspense fallback={<DataTablePageSkeleton />}>
        <CustomersPageContent />
      </Suspense>
    </RequirePermission>
  );
}
