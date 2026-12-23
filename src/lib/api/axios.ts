import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import ENDPOINTS from "@/lib/api/endpoints";
import { normalizeApiError } from "@/lib/api/api-error";
import { tokenStore } from "@/lib/api/token-store";

const configuredBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

export const API_BASE_URL = (
  configuredBaseUrl || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 30_000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

/** A bare client is used for refresh calls so a 401 can never recurse. */
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 20_000,
  headers: { "Content-Type": "application/json" },
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string> | null = null;

export async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post(ENDPOINTS.AUTH.REFRESH_TOKEN, {})
      .then((response) => {
        const token = response.data?.data?.accessToken;
        if (typeof token !== "string" || !token) {
          throw new Error("The refresh response did not include an access token.");
        }
        tokenStore.set(token);
        return token;
      })
      .catch((error: unknown) => {
        tokenStore.clear({ expired: true });
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    if (
      status === 401 &&
      config &&
      !config._retry &&
      !config.url?.includes(ENDPOINTS.AUTH.LOGIN) &&
      !config.url?.includes(ENDPOINTS.AUTH.REGISTER) &&
      !config.url?.includes(ENDPOINTS.AUTH.REFRESH_TOKEN)
    ) {
      config._retry = true;
      try {
        const token = await refreshAccessToken();
        config.headers.Authorization = `Bearer ${token}`;
        return api.request(config);
      } catch {
        return Promise.reject(
          normalizeApiError(error.response?.data, 401),
        );
      }
    }

    if (status === 401 && config?._retry) {
      // The retried request was rejected even after a fresh access token.
      tokenStore.clear({ expired: true });
    }

    if (!error.response) {
      if (axios.isCancel(error) || error.code === "ERR_CANCELED") {
        throw error;
      }
      const isTimeout = error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";
      throw normalizeApiError(
        {
          success: false,
          code: isTimeout ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
          message: isTimeout
            ? "The request took too long. Please try again."
            : "Unable to reach the billing service. Check your connection and try again.",
        },
        0,
      );
    }

    throw normalizeApiError(error.response.data, error.response.status);
  },
);

export function merchantHeaders(merchantId: string): Record<string, string> {
  return { "X-Merchant-Id": merchantId };
}

export type ApiRequestOptions = Pick<AxiosRequestConfig, "signal">;
