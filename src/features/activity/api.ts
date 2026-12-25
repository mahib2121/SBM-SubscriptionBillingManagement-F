import { api, cleanParams, unwrapList } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

import type { ActivityEntry, ActivityFilters } from "./types";

export const activityApi = {
  list: (f: ActivityFilters) =>
    unwrapList(api.get<ApiResponse<ActivityEntry[]>>("/activity", { params: cleanParams(f) })),
};
