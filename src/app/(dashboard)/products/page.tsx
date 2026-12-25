import type { Metadata } from "next";

import { ProductList } from "@/features/products/components/product-list";

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return <ProductList />;
}
