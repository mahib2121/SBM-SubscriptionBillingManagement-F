import type { Metadata } from "next";
import { ProductDetail } from "@/modules/products/components/product-detail";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Product details" };

export default function ProductDetailPage() {
  return (
    <RequirePermission capability="products.view">
      <ProductDetail />
    </RequirePermission>
  );
}
