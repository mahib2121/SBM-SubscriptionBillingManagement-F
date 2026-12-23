"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/api-error";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import { useAuth } from "@/providers/auth-provider";
import {
  getMerchantSettings,
  updateMerchantSettings,
} from "@/modules/settings/services/settings.api";
import type { MerchantUpdatePayload } from "@/modules/settings/types/settings.types";

export const merchantSettingsKeys = {
  detail: (merchantId: string) =>
    ["merchants", merchantId, "settings"] as const,
};

export function useMerchantSettings() {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: merchantSettingsKeys.detail(merchantId),
    queryFn: ({ signal }) => getMerchantSettings(merchantId, { signal }),
  });
}

export function useUpdateMerchantSettings() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  const { refreshProfile } = useAuth();
  return useMutation({
    mutationFn: (payload: MerchantUpdatePayload) =>
      updateMerchantSettings(merchantId, payload),
    onSuccess: async (merchant) => {
      queryClient.setQueryData(merchantSettingsKeys.detail(merchantId), merchant);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["merchants", merchantId, "activity"],
        }),
        refreshProfile().catch(() => undefined),
      ]);
      toast.success("Merchant settings saved");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
