import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import { unwrap, type ApiResponse } from "@/lib/api/response";
import type {
  AnalyticsSummary,
  ChurnPoint,
  MrrPoint,
} from "@/modules/analytics/types/analytics.types";

export async function getAnalyticsSummary(
  merchantId: string,
  options: ApiRequestOptions = {},
): Promise<AnalyticsSummary> {
  const response = await api.get<ApiResponse<AnalyticsSummary>>(
    ENDPOINTS.ANALYTICS.SUMMARY,
    { headers: merchantHeaders(merchantId), signal: options.signal },
  );
  return unwrap(response.data);
}

function normalizeMrrPoint(raw: Record<string, unknown>, index: number): MrrPoint | null {
  const mrr = raw.mrr ?? raw.value ?? raw.amount;
  if (typeof mrr !== "string" && typeof mrr !== "number") return null;
  const labelSource =
    raw.label ?? raw.month ?? raw.period ?? raw.date ?? raw.name ?? index + 1;
  const label =
    typeof labelSource === "string" || typeof labelSource === "number"
      ? String(labelSource)
      : String(index + 1);
  return {
    label,
    mrr: String(mrr),
    currency: typeof raw.currency === "string" ? raw.currency : undefined,
  };
}

/**
 * The design document defines MRR-over-time but not its point shape.
 * This accepts either an array of points or an object containing a point
 * array, and never invents points when the payload is not recognized.
 */
export async function getMrrTrend(
  merchantId: string,
  options: ApiRequestOptions = {},
): Promise<MrrPoint[]> {
  const response = await api.get<ApiResponse<unknown>>(ENDPOINTS.ANALYTICS.MRR, {
    headers: merchantHeaders(merchantId),
    signal: options.signal,
  });
  const data = unwrap(response.data);

  let rawPoints: unknown = data;
  if (data && !Array.isArray(data) && typeof data === "object") {
    const record = data as Record<string, unknown>;
    rawPoints = record.points ?? record.history ?? record.series ?? [];
  }
  if (!Array.isArray(rawPoints)) return [];

  return rawPoints
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map(normalizeMrrPoint)
    .filter((item): item is MrrPoint => item !== null);
}

function normalizeChurnPoint(raw: Record<string, unknown>, index: number): ChurnPoint | null {
  const canceled = raw.canceled ?? raw.canceledCount ?? raw.count;
  const rate = raw.churnRate ?? raw.rate ?? 0;
  if (typeof canceled !== "number" && typeof canceled !== "string") return null;
  const labelSource =
    raw.label ?? raw.month ?? raw.period ?? raw.date ?? raw.name ?? index + 1;
  return {
    label:
      typeof labelSource === "string" || typeof labelSource === "number"
        ? String(labelSource)
        : String(index + 1),
    canceled: Number(canceled) || 0,
    churnRate: String(rate),
  };
}

/**
 * Accept either an array of churn points or an object containing a point
 * array. Unrecognized payloads resolve to an empty series rather than
 * invented data, which the page renders as an empty state.
 */
export async function getChurnTrend(
  merchantId: string,
  options: ApiRequestOptions = {},
): Promise<ChurnPoint[]> {
  const response = await api.get<ApiResponse<unknown>>(
    ENDPOINTS.ANALYTICS.CHURN,
    { headers: merchantHeaders(merchantId), signal: options.signal },
  );
  const data = unwrap(response.data);

  let rawPoints: unknown = data;
  if (data && !Array.isArray(data) && typeof data === "object") {
    const record = data as Record<string, unknown>;
    rawPoints = record.points ?? record.history ?? record.series ?? [];
  }
  if (!Array.isArray(rawPoints)) return [];

  return rawPoints
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map(normalizeChurnPoint)
    .filter((item): item is ChurnPoint => item !== null);
}
