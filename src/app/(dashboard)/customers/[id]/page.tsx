import type { Metadata } from "next";
import { CustomerDetail } from "@/modules/customers/components/customer-detail";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Customer details" };

export default function CustomerDetailPage() {
  return (
    <RequirePermission capability="customers.view">
      <CustomerDetail />
    </RequirePermission>
  );
}
