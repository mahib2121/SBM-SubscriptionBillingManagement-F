import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import { unwrap, type ApiResponse } from "@/lib/api/response";
import type {
  GatewayConfig,
  GatewayConfigPayload,
} from "@/modules/gateways/types/gateways.types";

/** Lowercase gateway identifier used in gateway URLs. */
export const SSLCOMMERZ_GATEWAY = "sslcommerz";

export async function getGatewayConfig(
  merchantId: string,
  gateway: string,
  options: ApiRequestOptions = {},
): Promise<GatewayConfig> {
  const response = await api.get<ApiResponse<GatewayConfig>>(
    ENDPOINTS.GATEWAYS.DETAIL(gateway),
    { headers: merchantHeaders(merchantId), signal: options.signal },
  );
  return unwrap(response.data);
}

export async function updateGatewayConfig(
  merchantId: string,
  gateway: string,
  payload: GatewayConfigPayload,
): Promise<GatewayConfig> {
  const response = await api.put<ApiResponse<GatewayConfig>>(
    ENDPOINTS.GATEWAYS.UPDATE(gateway),
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}
