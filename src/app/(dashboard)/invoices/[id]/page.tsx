import type { Metadata } from "next";
import { InvoiceDetail } from "@/modules/invoices/components/invoice-detail";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Invoice details" };

export default function InvoiceDetailPage() {
  return (
    <RequirePermission capability="invoices.view">
      <InvoiceDetail />
    </RequirePermission>
  );
}
