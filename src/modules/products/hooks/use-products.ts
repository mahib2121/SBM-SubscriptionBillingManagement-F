"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/api-error";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import {
  archiveProduct,
  createProduct,
  getProduct,
  listProducts,
  updateProduct,
} from "@/modules/products/services/products.api";
import type {
  ProductListParams,
  ProductPayload,
} from "@/modules/products/types/products.types";

export const productKeys = {
  all: (merchantId: string) => ["merchants", merchantId, "products"] as const,
  lists: (merchantId: string) =>
    [...productKeys.all(merchantId), "list"] as const,
  list: (merchantId: string, params: ProductListParams) =>
    [...productKeys.lists(merchantId), params] as const,
  details: (merchantId: string) =>
    [...productKeys.all(merchantId), "detail"] as const,
  detail: (merchantId: string, id: string) =>
    [...productKeys.details(merchantId), id] as const,
};

export function useProducts(params: ProductListParams) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: productKeys.list(merchantId, params),
    queryFn: ({ signal }) => listProducts(merchantId, params, { signal }),
  });
}

export function useProduct(id: string) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: productKeys.detail(merchantId, id),
    queryFn: ({ signal }) => getProduct(merchantId, id, { signal }),
    enabled: Boolean(id),
  });
}

export function useCreateProduct() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProductPayload) => createProduct(merchantId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: productKeys.all(merchantId) });
      toast.success("Product created");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateProduct() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ProductPayload }) =>
      updateProduct(merchantId, id, payload),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: productKeys.lists(merchantId) }),
        queryClient.invalidateQueries({
          queryKey: productKeys.detail(merchantId, variables.id),
        }),
      ]);
      toast.success("Product updated");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useArchiveProduct() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archiveProduct(merchantId, id),
    onSuccess: async (_data, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: productKeys.lists(merchantId) }),
        queryClient.invalidateQueries({
          queryKey: productKeys.detail(merchantId, id),
        }),
      ]);
      toast.success("Product archived");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
