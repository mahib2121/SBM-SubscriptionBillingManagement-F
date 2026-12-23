"use client";

import { useQuery } from "@tanstack/react-query";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import { listActivity } from "@/modules/activity/services/activity.api";
import type { ActivityListParams } from "@/modules/activity/types/activity.types";

export const activityKeys = {
  all: (merchantId: string) => ["merchants", merchantId, "activity"] as const,
  lists: (merchantId: string) => [...activityKeys.all(merchantId), "list"] as const,
  list: (merchantId: string, params: ActivityListParams) =>
    [...activityKeys.lists(merchantId), params] as const,
};

export function useActivity(params: ActivityListParams) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: activityKeys.list(merchantId, params),
    queryFn: ({ signal }) => listActivity(merchantId, params, { signal }),
  });
}
