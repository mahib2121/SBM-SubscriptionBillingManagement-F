import { api, cleanParams, unwrap, unwrapList } from "@/lib/api-client";
import { getApiError } from "@/lib/errors";
import type { ApiResponse } from "@/types/api";

import type {
  CancelSubscriptionInput,
  CreateSubscriptionInput,
  PlanOption,
  Subscription,
  SubscriptionDetail,
  SubscriptionFilters,
  SubscriptionListItem,
} from "./types";

export const CHANGE_PLAN_UNAVAILABLE = "Changing plans is not available on the backend yet.";

/** Known 404 codes for change-plan; a 404 without them means the route itself does not exist. */
const CHANGE_PLAN_KNOWN_404 = ["SUBSCRIPTION_NOT_FOUND", "PLAN_NOT_FOUND"];

export function isChangePlanUnavailable(err: unknown): boolean {
  const e = getApiError(err);
  if (e.status === 501) return true;
  return e.status === 404 && !(e.code && CHANGE_PLAN_KNOWN_404.includes(e.code));
}

export const subscriptionApi = {
  list: (f: SubscriptionFilters) =>
    unwrapList(api.get<ApiResponse<SubscriptionListItem[]>>("/subscriptions", { params: cleanParams(f) })),
  get: (id: string) => unwrap(api.get<ApiResponse<SubscriptionDetail>>(`/subscriptions/${id}`)),
  create: (body: CreateSubscriptionInput) =>
    unwrap(api.post<ApiResponse<SubscriptionDetail>>("/subscriptions", body)),
  cancel: (id: string, body: CancelSubscriptionInput) =>
    unwrap(api.post<ApiResponse<Subscription>>(`/subscriptions/${id}/cancel`, body)),
  pause: (id: string) => unwrap(api.post<ApiResponse<Subscription>>(`/subscriptions/${id}/pause`)),
  resume: (id: string) => unwrap(api.post<ApiResponse<Subscription>>(`/subscriptions/${id}/resume`)),
  /**
   * POST /subscriptions/:id/change-plan — design document only, not on the backend yet (plan 0.4 phase E).
   * Body assumed `{ planId }`; the switch applies from the next period (sets `pendingPlanId`).
   */
  changePlan: async (id: string, planId: string) => {
    try {
      return await unwrap(api.post<ApiResponse<Subscription>>(`/subscriptions/${id}/change-plan`, { planId }));
    } catch (err) {
      if (isChangePlanUnavailable(err)) throw new Error(CHANGE_PLAN_UNAVAILABLE);
      throw err;
    }
  },
  /** Active plans for pickers (GET /plans?status=active, max page size). */
  activePlans: () =>
    unwrapList(api.get<ApiResponse<PlanOption[]>>("/plans", { params: { status: "active", limit: 100 } })),
};
