"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/api-error";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import { productKeys } from "@/modules/products/hooks/use-products";
import {
  archivePlan,
  createPlan,
  getPlan,
  listPlans,
  updatePlan,
} from "@/modules/plans/services/plans.api";
import type {
  PlanListParams,
  PlanPayload,
} from "@/modules/plans/types/plans.types";

export const planKeys = {
  all: (merchantId: string) => ["merchants", merchantId, "plans"] as const,
  lists: (merchantId: string) => [...planKeys.all(merchantId), "list"] as const,
  list: (merchantId: string, params: PlanListParams) =>
    [...planKeys.lists(merchantId), params] as const,
  details: (merchantId: string) => [...planKeys.all(merchantId), "detail"] as const,
  detail: (merchantId: string, id: string) =>
    [...planKeys.details(merchantId), id] as const,
};

export function usePlans(params: PlanListParams) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: planKeys.list(merchantId, params),
    queryFn: ({ signal }) => listPlans(merchantId, params, { signal }),
  });
}

export function usePlan(id: string) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: planKeys.detail(merchantId, id),
    queryFn: ({ signal }) => getPlan(merchantId, id, { signal }),
    enabled: Boolean(id),
  });
}

export function useCreatePlan() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PlanPayload) => createPlan(merchantId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: planKeys.all(merchantId) }),
        queryClient.invalidateQueries({ queryKey: productKeys.all(merchantId) }),
      ]);
      toast.success("Plan created");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdatePlan() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PlanPayload }) =>
      updatePlan(merchantId, id, payload),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: planKeys.lists(merchantId) }),
        queryClient.invalidateQueries({
          queryKey: planKeys.detail(merchantId, variables.id),
        }),
        queryClient.invalidateQueries({ queryKey: productKeys.all(merchantId) }),
      ]);
      toast.success("Plan updated");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useArchivePlan() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archivePlan(merchantId, id),
    onSuccess: async (_data, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: planKeys.lists(merchantId) }),
        queryClient.invalidateQueries({
          queryKey: planKeys.detail(merchantId, id),
        }),
        queryClient.invalidateQueries({ queryKey: productKeys.all(merchantId) }),
      ]);
      toast.success("Plan archived");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
