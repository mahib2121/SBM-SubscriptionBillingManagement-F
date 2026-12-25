import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";

import { useMerchantStore } from "@/stores/merchant-store";
import type { ApiResponse, Meta, Paginated } from "@/types/api";

/**
 * Axios instance for every dashboard call (plan 3.2).
 * - baseURL is `/api/v1` on the frontend origin; next.config.ts rewrites it to Express.
 * - Cookies (`accessToken`, `refreshToken`) are httpOnly and first-party; we never read them.
 */
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const merchantId = useMerchantStore.getState().merchantId;
  if (merchantId && !config.headers["X-Merchant-Id"]) {
    config.headers["X-Merchant-Id"] = merchantId;
  }
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

// One refresh for many parallel 401s: the refresh token rotates and reuse logs out everywhere.
let refreshing: Promise<void> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const url = original?.url ?? "";
    // /auth/me may refresh (an expired access token with a valid refresh token is still a session);
    // login, register, refresh-token and logout must never trigger a refresh.
    const isMeCall = url.startsWith("/auth/me");
    const isAuthCall = url.startsWith("/auth/") && !isMeCall;

    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      refreshing ??= api
        .post("/auth/refresh-token")
        .then(() => undefined)
        .finally(() => {
          refreshing = null;
        });
      try {
        await refreshing;
        return api(original);
      } catch {
        // For /auth/me, let the caller decide (the dashboard gate redirects; public pages show "logged out").
        if (typeof window !== "undefined" && !isMeCall) {
          useMerchantStore.getState().clear();
          const here = window.location.pathname + window.location.search;
          if (!window.location.pathname.startsWith("/login")) {
            // Hard navigation on purpose: this runs outside React and must drop all in-memory state.
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            window.location.href = `/login?next=${encodeURIComponent(here)}`;
          }
        }
      }
    }
    return Promise.reject(error);
  },
);

/** Await an axios call and return the envelope's `data`. */
export async function unwrap<T>(promise: Promise<AxiosResponse<ApiResponse<T>>>): Promise<T> {
  const res = await promise;
  return res.data.data;
}

/** Await a list call and return `{ data, meta }`. Meta falls back to a single page if missing. */
export async function unwrapList<T>(promise: Promise<AxiosResponse<ApiResponse<T[]>>>): Promise<Paginated<T>> {
  const res = await promise;
  const data = res.data.data ?? [];
  const meta: Meta = res.data.meta ?? { page: 1, limit: data.length, total: data.length, totalPages: 1 };
  return { data, meta };
}

/** Drop undefined / null / "" values so they are not sent as query params. */
export function cleanParams<T extends object>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""),
  ) as Partial<T>;
}
