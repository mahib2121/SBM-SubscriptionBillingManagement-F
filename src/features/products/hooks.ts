"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiError } from "@/lib/errors";
import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";

import { productApi } from "./api";
import type { CreateProductInput, ProductFilters, UpdateProductInput } from "./types";

export const productKeys = {
  all: (m: MerchantKey) => mk(m, "products"),
  list: (m: MerchantKey, f: ProductFilters) => mk(m, "products", "list", f),
  detail: (m: MerchantKey, id: string) => mk(m, "products", "detail", id),
};

/** Plans keys are prefixed "plans"; product changes affect plan rows (product name / archived plans). */
const plansPrefix = (m: MerchantKey) => mk(m, "plans");

/** Friendly text for catalog error codes not in the shared ERROR_MESSAGES map. */
const PRODUCT_ERRORS: Record<string, string> = {
  PRODUCT_NOT_FOUND: "This product no longer exists.",
  PRODUCT_ALREADY_ARCHIVED: "This product is already archived.",
};

/** Re-throw known codes as plain Errors so ConfirmDialog toasts friendly text. */
function friendly(err: unknown): never {
  const code = getApiError(err).code;
  if (code && PRODUCT_ERRORS[code]) throw new Error(PRODUCT_ERRORS[code]);
  throw err;
}

export function useProducts(filters: ProductFilters) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: productKeys.list(m, filters),
    queryFn: () => productApi.list(filters),
    placeholderData: keepPreviousData,
    enabled: !!m,
  });
}

/** Up to 100 products for selects (plan form, plan filter). */
export function useProductOptions(status?: "active" | "archived") {
  return useProducts({ page: 1, limit: 100, status });
}

export function useProduct(id: string) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: productKeys.detail(m, id),
    queryFn: () => productApi.get(id),
    enabled: !!m && !!id,
  });
}

/** Used by FormDialog: it toasts success/errors itself. */
export function useCreateProduct() {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (body: CreateProductInput) => productApi.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all(m) }),
  });
}

/** Used by FormDialog: it toasts success/errors itself. */
export function useUpdateProduct(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (body: UpdateProductInput) => productApi.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: productKeys.all(m) });
      // Plan rows embed the product name.
      qc.invalidateQueries({ queryKey: plansPrefix(m) });
    },
  });
}

/** DELETE /products/:id — archives the product and its active plans. Used by ConfirmDialog. */
export function useArchiveProduct(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: () => productApi.archive(id).catch(friendly),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: productKeys.all(m) });
      qc.invalidateQueries({ queryKey: plansPrefix(m) });
      const n = data.archivedPlanIds?.length ?? 0;
      toast.success(
        n > 0 ? `Product archived along with ${n} active plan${n === 1 ? "" : "s"}` : "Product archived",
      );
    },
  });
}
