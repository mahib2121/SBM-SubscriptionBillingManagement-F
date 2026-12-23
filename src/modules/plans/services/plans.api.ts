import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import {
  unwrap,
  unwrapList,
  type ApiResponse,
  type Paginated,
} from "@/lib/api/response";
import type {
  Plan,
  PlanListParams,
  PlanPayload,
} from "@/modules/plans/types/plans.types";

function compactParams(params: PlanListParams): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") result[key] = value;
  }
  return result;
}

export async function listPlans(
  merchantId: string,
  params: PlanListParams,
  options: ApiRequestOptions = {},
): Promise<Paginated<Plan>> {
  const response = await api.get<ApiResponse<Plan[]>>(ENDPOINTS.PLANS.LIST, {
    headers: merchantHeaders(merchantId),
    params: compactParams(params),
    signal: options.signal,
  });
  return unwrapList(response.data);
}

export async function getPlan(
  merchantId: string,
  id: string,
  options: ApiRequestOptions = {},
): Promise<Plan> {
  const response = await api.get<ApiResponse<Plan>>(ENDPOINTS.PLANS.DETAIL(id), {
    headers: merchantHeaders(merchantId),
    signal: options.signal,
  });
  return unwrap(response.data);
}

export async function createPlan(
  merchantId: string,
  payload: PlanPayload,
): Promise<Plan> {
  const response = await api.post<ApiResponse<Plan>>(
    ENDPOINTS.PLANS.CREATE,
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function updatePlan(
  merchantId: string,
  id: string,
  payload: PlanPayload,
): Promise<Plan> {
  const response = await api.patch<ApiResponse<Plan>>(
    ENDPOINTS.PLANS.UPDATE(id),
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function archivePlan(merchantId: string, id: string): Promise<Plan | null> {
  const response = await api.post<ApiResponse<Plan | null>>(
    ENDPOINTS.PLANS.ARCHIVE(id),
    {},
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}
