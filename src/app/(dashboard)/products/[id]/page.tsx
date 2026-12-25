import type { Metadata } from "next";

import { ProductPlans } from "@/features/plans/components/product-plans";
import { ProductDetailView } from "@/features/products/components/product-detail";

export const metadata: Metadata = { title: "Product" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetailView id={id} plansSection={<ProductPlans productId={id} />} />;
}
