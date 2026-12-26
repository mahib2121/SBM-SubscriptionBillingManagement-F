import { api, cleanParams, unwrap, unwrapList } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

import type {
  ArchivedProduct,
  CreateProductInput,
  Product,
  ProductDetail,
  ProductFilters,
  ProductListItem,
  UpdateProductInput,
} from "./types";

export const productApi = {
  list: (f: ProductFilters) =>
    unwrapList(api.get<ApiResponse<ProductListItem[]>>("/products", { params: cleanParams(f) })),
  get: (id: string) => unwrap(api.get<ApiResponse<ProductDetail>>(`/products/${id}`)),
  create: (body: CreateProductInput) => unwrap(api.post<ApiResponse<Product>>("/products", body)),
  update: (id: string, body: UpdateProductInput) =>
    unwrap(api.patch<ApiResponse<Product>>(`/products/${id}`, body)),
  /** Archives the product and all its active plans. */
  archive: (id: string) => unwrap(api.delete<ApiResponse<ArchivedProduct>>(`/products/${id}`)),
};
