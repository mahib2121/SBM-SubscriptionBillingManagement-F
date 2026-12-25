"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";
import type { SubscriptionStatus } from "@/types/api";

import { subscriptionApi } from "./api";
import type { CancelSubscriptionInput, CreateSubscriptionInput, PlanOption, SubscriptionFilters } from "./types";

export const subscriptionKeys = {
  all: (m: MerchantKey) => mk(m, "subscriptions"),
  list: (m: MerchantKey, f: SubscriptionFilters) => mk(m, "subscriptions", "list", f),
  detail: (m: MerchantKey, id: string) => mk(m, "subscriptions", "detail", id),
  /** Under the plans prefix so plan create / archive refreshes the pickers. */
  activePlans: (m: MerchantKey) => mk(m, "plans", "active-options"),
};

/** Roles allowed to create subscriptions and run actions (API: OWNER, ADMIN). */
export const SUBSCRIPTION_WRITE_ROLES = ["OWNER", "ADMIN"] as const;

export function useSubscriptions(filters: SubscriptionFilters) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: subscriptionKeys.list(m, filters),
    queryFn: () => subscriptionApi.list(filters),
    placeholderData: keepPreviousData,
  });
}

export function useSubscription(id: string) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: subscriptionKeys.detail(m, id),
    queryFn: () => subscriptionApi.get(id),
  });
}

/** Active plans whose product is also active (an inactive product returns 404 PLAN_NOT_FOUND). */
export function useActivePlans(options: { enabled?: boolean } = {}) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: subscriptionKeys.activePlans(m),
    queryFn: subscriptionApi.activePlans,
    select: (res): PlanOption[] => res.data.filter((p) => p.isActive && p.product?.isActive !== false),
    enabled: options.enabled ?? true,
    staleTime: 60_000,
  });
}

/** Everything a subscription change can affect: subscriptions, customer counts, invoices, analytics. */
function invalidateAfterChange(qc: QueryClient, m: MerchantKey) {
  qc.invalidateQueries({ queryKey: subscriptionKeys.all(m) });
  qc.invalidateQueries({ queryKey: mk(m, "customers") });
  qc.invalidateQueries({ queryKey: mk(m, "invoices") });
  qc.invalidateQueries({ queryKey: mk(m, "analytics") });
}

/** The new-subscription page handles errors and the success toast itself. */
export function useCreateSubscription() {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (body: CreateSubscriptionInput) => subscriptionApi.create(body),
    onSuccess: () => invalidateAfterChange(qc, m),
  });
}

/** Used inside FormDialog (it toasts). */
export function useCancelSubscription(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (body: CancelSubscriptionInput) => subscriptionApi.cancel(id, body),
    onSuccess: () => invalidateAfterChange(qc, m),
  });
}

/** Used inside ConfirmDialog (it toasts errors; success is toasted here). */
export function usePauseSubscription(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: () => subscriptionApi.pause(id),
    onSuccess: () => {
      invalidateAfterChange(qc, m);
      toast.success("Subscription paused");
    },
  });
}

/** Used inside ConfirmDialog (it toasts errors; success is toasted here). */
export function useResumeSubscription(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: () => subscriptionApi.resume(id),
    onSuccess: () => {
      invalidateAfterChange(qc, m);
      toast.success("Subscription resumed");
    },
  });
}

/** Used inside FormDialog (it toasts). Phase E endpoint; see subscriptionApi.changePlan. */
export function useChangePlan(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (planId: string) => subscriptionApi.changePlan(id, planId),
    onSuccess: () => invalidateAfterChange(qc, m),
  });
}

export type SubscriptionAction = "pause" | "resume" | "changePlan" | "cancel";

/** Plan 5.2 status → actions table. */
export const ACTIONS_BY_STATUS: Record<SubscriptionStatus, readonly SubscriptionAction[]> = {
  TRIALING: ["pause", "changePlan", "cancel"],
  ACTIVE: ["pause", "changePlan", "cancel"],
  PAST_DUE: ["changePlan", "cancel"],
  PAUSED: ["resume", "cancel"],
  CANCELED: [],
  EXPIRED: [],
};
