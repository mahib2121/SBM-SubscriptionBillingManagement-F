"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiError } from "@/lib/errors";
import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";

import { planApi } from "./api";
import type { CreatePlanInput, PlanFilters, UpdatePlanInput } from "./types";

export const planKeys = {
  all: (m: MerchantKey) => mk(m, "plans"),
  list: (m: MerchantKey, f: PlanFilters) => mk(m, "plans", "list", f),
  detail: (m: MerchantKey, id: string) => mk(m, "plans", "detail", id),
};

/** Product detail embeds its plans and the product list counts them. */
const productsPrefix = (m: MerchantKey) => mk(m, "products");

/** Friendly text for plan-related codes not in the shared ERROR_MESSAGES map. */
export const PLAN_ERRORS: Record<string, string> = {
  PLAN_NOT_FOUND: "This plan no longer exists.",
  PLAN_ALREADY_ARCHIVED: "This plan is already archived.",
  PRODUCT_NOT_FOUND: "That product no longer exists. Pick another product.",
  PRODUCT_INACTIVE: "That product is archived. Pick an active product.",
};

/** Turn a known error code into a plain Error with friendly text; other errors pass through. */
export function friendlyPlanError(err: unknown): unknown {
  const code = getApiError(err).code;
  return code && PLAN_ERRORS[code] ? new Error(PLAN_ERRORS[code]) : err;
}

export function usePlans(filters: PlanFilters) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: planKeys.list(m, filters),
    queryFn: () => planApi.list(filters),
    placeholderData: keepPreviousData,
    enabled: !!m,
  });
}

export function usePlan(id: string) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: planKeys.detail(m, id),
    queryFn: () => planApi.get(id),
    enabled: !!m && !!id,
  });
}

/** Used by FormDialog (it toasts success and errors). */
export function useCreatePlan() {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (body: CreatePlanInput) => planApi.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: planKeys.all(m) });
      qc.invalidateQueries({ queryKey: productsPrefix(m) });
    },
  });
}

/** Used by FormDialog (it toasts success and errors). */
export function useUpdatePlan(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (body: UpdatePlanInput) => planApi.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: planKeys.all(m) });
      qc.invalidateQueries({ queryKey: productsPrefix(m) });
    },
  });
}

/** POST /plans/:id/archive. Used by ConfirmDialog (it toasts errors). */
export function useArchivePlan(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: () =>
      planApi.archive(id).catch((err: unknown) => {
        throw friendlyPlanError(err);
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: planKeys.all(m) });
      qc.invalidateQueries({ queryKey: productsPrefix(m) });
      toast.success("Plan archived");
    },
  });
}
