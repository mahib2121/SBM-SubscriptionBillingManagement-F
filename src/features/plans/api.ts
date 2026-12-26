import { api, cleanParams, unwrap, unwrapList } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

import type { CreatePlanInput, Plan, PlanDetail, PlanFilters, UpdatePlanInput } from "./types";

export const planApi = {
  list: (f: PlanFilters) => unwrapList(api.get<ApiResponse<Plan[]>>("/plans", { params: cleanParams(f) })),
  get: (id: string) => unwrap(api.get<ApiResponse<PlanDetail>>(`/plans/${id}`)),
  create: (body: CreatePlanInput) => unwrap(api.post<ApiResponse<Plan>>("/plans", body)),
  update: (id: string, body: UpdatePlanInput) => unwrap(api.patch<ApiResponse<Plan>>(`/plans/${id}`, body)),
  archive: (id: string) => unwrap(api.post<ApiResponse<Plan>>(`/plans/${id}/archive`)),
};
