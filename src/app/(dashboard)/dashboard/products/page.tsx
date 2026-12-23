import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductsPageContent } from "@/modules/products/components/products-page-content";
import { DataTablePageSkeleton } from "@/components/shared/page-skeleton";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <RequirePermission capability="products.view">
      <Suspense fallback={<DataTablePageSkeleton />}>
        <ProductsPageContent />
      </Suspense>
    </RequirePermission>
  );
}
