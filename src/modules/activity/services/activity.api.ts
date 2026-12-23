import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import {
  unwrapList,
  type ApiResponse,
  type Paginated,
} from "@/lib/api/response";
import type {
  ActivityListParams,
  ActivityLogEntry,
} from "@/modules/activity/types/activity.types";

export async function listActivity(
  merchantId: string,
  params: ActivityListParams,
  options: ApiRequestOptions = {},
): Promise<Paginated<ActivityLogEntry>> {
  const response = await api.get<ApiResponse<ActivityLogEntry[]>>(
    ENDPOINTS.ACTIVITY.LIST,
    {
      headers: merchantHeaders(merchantId),
      params,
      signal: options.signal,
    },
  );
  return unwrapList(response.data);
}
