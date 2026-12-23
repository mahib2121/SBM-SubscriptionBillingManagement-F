"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/api-error";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import {
  cancelSubscription,
  createSubscription,
  getSubscription,
  listSubscriptions,
  pauseSubscription,
  resumeSubscription,
} from "@/modules/subscriptions/services/subscriptions.api";
import type {
  CancelSubscriptionPayload,
  CreateSubscriptionPayload,
  SubscriptionListParams,
} from "@/modules/subscriptions/types/subscriptions.types";

export const subscriptionKeys = {
  all: (merchantId: string) => ["merchants", merchantId, "subscriptions"] as const,
  lists: (merchantId: string) => [...subscriptionKeys.all(merchantId), "list"] as const,
  list: (merchantId: string, params: SubscriptionListParams) =>
    [...subscriptionKeys.lists(merchantId), params] as const,
  details: (merchantId: string) =>
    [...subscriptionKeys.all(merchantId), "detail"] as const,
  detail: (merchantId: string, id: string) =>
    [...subscriptionKeys.details(merchantId), id] as const,
};

async function invalidateRelated(
  queryClient: ReturnType<typeof useQueryClient>,
  merchantId: string,
  subscriptionId?: string,
) {
  const roots = ["subscriptions", "customers", "invoices", "payments", "analytics", "activity"];
  await Promise.all(
    roots.map((root) =>
      queryClient.invalidateQueries({
        queryKey: ["merchants", merchantId, root],
      }),
    ),
  );
  if (subscriptionId) {
    await queryClient.invalidateQueries({
      queryKey: subscriptionKeys.detail(merchantId, subscriptionId),
    });
  }
}

export function useSubscriptions(params: SubscriptionListParams) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: subscriptionKeys.list(merchantId, params),
    queryFn: ({ signal }) => listSubscriptions(merchantId, params, { signal }),
  });
}

export function useSubscription(id: string) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: subscriptionKeys.detail(merchantId, id),
    queryFn: ({ signal }) => getSubscription(merchantId, id, { signal }),
    enabled: Boolean(id),
  });
}

export function useCreateSubscription() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSubscriptionPayload) =>
      createSubscription(merchantId, payload),
    onSuccess: async () => {
      await invalidateRelated(queryClient, merchantId);
      toast.success("Subscription created");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useCancelSubscription() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: CancelSubscriptionPayload;
    }) => cancelSubscription(merchantId, id, payload),
    onSuccess: async (_data, variables) => {
      await invalidateRelated(queryClient, merchantId, variables.id);
      toast.success(
        variables.payload.atPeriodEnd
          ? "Subscription will cancel at the end of the period"
          : "Subscription canceled",
      );
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function usePauseSubscription() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => pauseSubscription(merchantId, id),
    onSuccess: async (_data, id) => {
      await invalidateRelated(queryClient, merchantId, id);
      toast.success("Subscription paused");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useResumeSubscription() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resumeSubscription(merchantId, id),
    onSuccess: async (_data, id) => {
      await invalidateRelated(queryClient, merchantId, id);
      toast.success("Subscription resumed with a new billing period");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
