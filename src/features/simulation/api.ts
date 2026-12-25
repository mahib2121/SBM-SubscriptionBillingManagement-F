import { api } from "@/lib/api-client";
import { getApiError } from "@/lib/errors";
import type { ApiResponse } from "@/types/api";

import type { BillingRunResult, SimulationActionResult, SimulationClock } from "./types";

type Raw = Record<string, unknown>;

const isObj = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);

function pickString(o: Raw, keys: string[]): string | null {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "string" && v) return v;
  }
  return null;
}

function pickNumber(o: Raw, keys: string[]): number | null {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (Array.isArray(v)) return v.length;
  }
  return null;
}

const NOW_KEYS = ["simulatedNow", "now", "simulatedAt", "currentTime", "current", "date", "clock"];
const REAL_KEYS = ["realNow", "realTime", "serverTime", "actualNow"];

/** Read a clock from whatever shape the API returns; null when none is present. */
export function toClock(raw: unknown): SimulationClock | null {
  if (!isObj(raw)) return null;
  const nested = isObj(raw.clock) ? raw.clock : null;
  const src = nested ?? raw;
  const simulatedNow = pickString(src, NOW_KEYS);
  if (!simulatedNow) return null;
  const realNow = pickString(src, REAL_KEYS) ?? pickString(raw, REAL_KEYS);
  const flag = src.isSimulated ?? src.simulated ?? src.enabled;
  const offset = pickNumber(src, ["offsetDays", "offsetMs", "offset"]);
  const isSimulated =
    typeof flag === "boolean"
      ? flag
      : offset !== null
        ? offset > 0
        : realNow
          ? Math.abs(new Date(simulatedNow).getTime() - new Date(realNow).getTime()) > 60_000
          : true;
  return { simulatedNow, realNow, isSimulated };
}

/** Read billing-run counts, which may sit at the top level or under run / billing / result. */
export function toRun(raw: unknown): BillingRunResult | null {
  if (!isObj(raw)) return null;
  const src = [raw.run, raw.billing, raw.result, raw.billingRun, raw.summary].find(isObj) ?? raw;
  const fields = {
    renewed: pickNumber(src, ["renewed", "renewals", "subscriptionsRenewed"]),
    trialsEnded: pickNumber(src, ["trialsEnded", "trialEnded", "trialsConverted"]),
    invoicesCreated: pickNumber(src, ["invoicesCreated", "invoices", "createdInvoices"]),
    overdue: pickNumber(src, ["overdue", "invoicesOverdue", "markedOverdue", "overdueInvoices"]),
    pastDue: pickNumber(src, ["pastDue", "movedToPastDue", "subscriptionsPastDue"]),
  };
  if (Object.values(fields).every((v) => v === null)) return null;
  return {
    renewed: fields.renewed ?? 0,
    trialsEnded: fields.trialsEnded ?? 0,
    invoicesCreated: fields.invoicesCreated ?? 0,
    overdue: fields.overdue ?? 0,
    pastDue: fields.pastDue ?? 0,
  };
}

function toAction(raw: unknown): SimulationActionResult {
  return { clock: toClock(raw), run: toRun(raw) };
}

export const simulationApi = {
  clock: async () => {
    const res = await api.get<ApiResponse<unknown>>("/simulation/clock");
    const clock = toClock(res.data.data);
    if (!clock) throw new Error("The simulation clock response was not understood.");
    return clock;
  },
  advance: async (advanceDays: number) =>
    toAction((await api.post<ApiResponse<unknown>>("/simulation/clock", { advanceDays })).data.data),
  runBilling: async () => toAction((await api.post<ApiResponse<unknown>>("/simulation/run-billing")).data.data),
  reset: async () => toAction((await api.delete<ApiResponse<unknown>>("/simulation/clock")).data.data),
};

/** 404 / 501 / 405: the backend does not have this endpoint yet (phase E). */
export function isEndpointUnavailable(err: unknown): boolean {
  const status = getApiError(err).status;
  return status === 404 || status === 405 || status === 501;
}

/** 422 SIMULATION_DISABLED: the merchant is not a sandbox. */
export function isSimulationDisabled(err: unknown): boolean {
  return getApiError(err).code === "SIMULATION_DISABLED";
}
