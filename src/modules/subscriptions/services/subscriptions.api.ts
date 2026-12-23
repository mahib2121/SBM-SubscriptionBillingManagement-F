import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import {
  unwrap,
  unwrapList,
  type ApiResponse,
  type Paginated,
} from "@/lib/api/response";
import type {
  CancelSubscriptionPayload,
  CreateSubscriptionPayload,
  Subscription,
  SubscriptionListParams,
} from "@/modules/subscriptions/types/subscriptions.types";

function compactParams(params: SubscriptionListParams): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") result[key] = value;
  }
  return result;
}

export async function listSubscriptions(
  merchantId: string,
  params: SubscriptionListParams,
  options: ApiRequestOptions = {},
): Promise<Paginated<Subscription>> {
  const response = await api.get<ApiResponse<Subscription[]>>(
    ENDPOINTS.SUBSCRIPTIONS.LIST,
    {
      headers: merchantHeaders(merchantId),
      params: compactParams(params),
      signal: options.signal,
    },
  );
  return unwrapList(response.data);
}

export async function getSubscription(
  merchantId: string,
  id: string,
  options: ApiRequestOptions = {},
): Promise<Subscription> {
  const response = await api.get<ApiResponse<Subscription>>(
    ENDPOINTS.SUBSCRIPTIONS.DETAIL(id),
    { headers: merchantHeaders(merchantId), signal: options.signal },
  );
  return unwrap(response.data);
}

export async function createSubscription(
  merchantId: string,
  payload: CreateSubscriptionPayload,
): Promise<Subscription> {
  const response = await api.post<ApiResponse<Subscription>>(
    ENDPOINTS.SUBSCRIPTIONS.CREATE,
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function cancelSubscription(
  merchantId: string,
  id: string,
  payload: CancelSubscriptionPayload,
): Promise<Subscription> {
  const response = await api.post<ApiResponse<Subscription>>(
    ENDPOINTS.SUBSCRIPTIONS.CANCEL(id),
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function pauseSubscription(
  merchantId: string,
  id: string,
): Promise<Subscription> {
  const response = await api.post<ApiResponse<Subscription>>(
    ENDPOINTS.SUBSCRIPTIONS.PAUSE(id),
    {},
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function resumeSubscription(
  merchantId: string,
  id: string,
): Promise<Subscription> {
  const response = await api.post<ApiResponse<Subscription>>(
    ENDPOINTS.SUBSCRIPTIONS.RESUME(id),
    {},
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}
