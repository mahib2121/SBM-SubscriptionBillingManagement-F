"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/api-error";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import {
  createCustomer,
  getCustomer,
  getCustomerSubscriptions,
  listCustomers,
  updateCustomer,
} from "@/modules/customers/services/customers.api";
import type {
  CustomerListParams,
  CustomerPayload,
} from "@/modules/customers/types/customers.types";

export const customerKeys = {
  all: (merchantId: string) => ["merchants", merchantId, "customers"] as const,
  lists: (merchantId: string) => [...customerKeys.all(merchantId), "list"] as const,
  list: (merchantId: string, params: CustomerListParams) =>
    [...customerKeys.lists(merchantId), params] as const,
  details: (merchantId: string) => [...customerKeys.all(merchantId), "detail"] as const,
  detail: (merchantId: string, id: string) =>
    [...customerKeys.details(merchantId), id] as const,
  subscriptions: (merchantId: string, id: string) =>
    [...customerKeys.detail(merchantId, id), "subscriptions"] as const,
};

export function useCustomers(params: CustomerListParams) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: customerKeys.list(merchantId, params),
    queryFn: ({ signal }) => listCustomers(merchantId, params, { signal }),
  });
}

export function useCustomer(id: string) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: customerKeys.detail(merchantId, id),
    queryFn: ({ signal }) => getCustomer(merchantId, id, { signal }),
    enabled: Boolean(id),
  });
}

export function useCustomerSubscriptions(id: string) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: customerKeys.subscriptions(merchantId, id),
    queryFn: ({ signal }) => getCustomerSubscriptions(merchantId, id, { signal }),
    enabled: Boolean(id),
  });
}

export function useCreateCustomer() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CustomerPayload) => createCustomer(merchantId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: customerKeys.all(merchantId) });
      toast.success("Customer created");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateCustomer() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CustomerPayload }) =>
      updateCustomer(merchantId, id, payload),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: customerKeys.lists(merchantId) }),
        queryClient.invalidateQueries({
          queryKey: customerKeys.detail(merchantId, variables.id),
        }),
      ]);
      toast.success("Customer updated");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
