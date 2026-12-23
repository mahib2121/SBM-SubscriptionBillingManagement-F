"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/api-error";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import {
  getGatewayConfig,
  SSLCOMMERZ_GATEWAY,
  updateGatewayConfig,
} from "@/modules/gateways/services/gateways.api";
import type { GatewayConfigPayload } from "@/modules/gateways/types/gateways.types";

export const gatewayKeys = {
  all: (merchantId: string) => ["merchants", merchantId, "gateways"] as const,
  detail: (merchantId: string, gateway: string) =>
    [...gatewayKeys.all(merchantId), gateway] as const,
};

export function useGatewayConfig(gateway: string = SSLCOMMERZ_GATEWAY) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: gatewayKeys.detail(merchantId, gateway),
    queryFn: ({ signal }) => getGatewayConfig(merchantId, gateway, { signal }),
  });
}

export function useUpdateGatewayConfig(gateway: string = SSLCOMMERZ_GATEWAY) {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GatewayConfigPayload) =>
      updateGatewayConfig(merchantId, gateway, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: gatewayKeys.detail(merchantId, gateway),
        }),
        queryClient.invalidateQueries({
          queryKey: ["merchants", merchantId, "activity"],
        }),
      ]);
      toast.success("Gateway settings saved");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
