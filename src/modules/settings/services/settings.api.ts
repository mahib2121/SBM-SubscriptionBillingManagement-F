import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import { unwrap, type ApiResponse } from "@/lib/api/response";
import type {
  Merchant,
  MerchantUpdatePayload,
} from "@/modules/settings/types/settings.types";

export async function getMerchantSettings(
  merchantId: string,
  options: ApiRequestOptions = {},
): Promise<Merchant> {
  const response = await api.get<ApiResponse<Merchant>>(ENDPOINTS.MERCHANT.DETAIL, {
    headers: merchantHeaders(merchantId),
    signal: options.signal,
  });
  return unwrap(response.data);
}

export async function updateMerchantSettings(
  merchantId: string,
  payload: MerchantUpdatePayload,
): Promise<Merchant> {
  const response = await api.patch<ApiResponse<Merchant>>(
    ENDPOINTS.MERCHANT.UPDATE,
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}
