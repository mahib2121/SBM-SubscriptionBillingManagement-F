"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useMerchant } from "@/features/merchant/hooks";
import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";

import { simulationApi } from "./api";
import type { SimulationActionResult } from "./types";

export const simulationKeys = {
  all: (m: MerchantKey) => mk(m, "simulation"),
  clock: (m: MerchantKey) => mk(m, "simulation", "clock"),
};

/**
 * GET /simulation/clock. Skipped unless the merchant is a sandbox; never retries, so a missing
 * endpoint (404) fails quietly. Safe to call from the top bar.
 */
export function useSimulationClock() {
  const m = useMerchantKey();
  const { data: merchant } = useMerchant();
  return useQuery({
    queryKey: simulationKeys.clock(m),
    queryFn: simulationApi.clock,
    enabled: !!m && merchant?.isSandbox === true,
    retry: false,
    staleTime: 60_000,
  });
}

/**
 * Every simulation action changes subscriptions, invoices, payments and analytics, so on success
 * the whole cache is invalidated. Callers show errors (some run inside ConfirmDialog).
 */
function useSimulationMutation<TVars>(fn: (v: TVars) => Promise<SimulationActionResult>) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: fn,
    onSuccess: (result) => {
      if (result.clock) qc.setQueryData(simulationKeys.clock(m), result.clock);
      void qc.invalidateQueries();
    },
  });
}

/** POST /simulation/clock { advanceDays } — moves the clock and runs billing. */
export function useAdvanceClock() {
  return useSimulationMutation((days: number) => simulationApi.advance(days));
}

/** POST /simulation/run-billing */
export function useRunBilling() {
  return useSimulationMutation<void>(() => simulationApi.runBilling());
}

/** DELETE /simulation/clock — back to real time. */
export function useResetClock() {
  return useSimulationMutation<void>(() => simulationApi.reset());
}
