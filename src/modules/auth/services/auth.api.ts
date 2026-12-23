import { api } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import { unwrap, type ApiResponse } from "@/lib/api/response";
import type {
  AuthTokensResponse,
  AuthUser,
  LoginPayload,
  RefreshResponse,
  RegisterPayload,
} from "@/modules/auth/types/auth.types";

export async function loginRequest(payload: LoginPayload): Promise<AuthTokensResponse> {
  const response = await api.post<ApiResponse<AuthTokensResponse>>(
    ENDPOINTS.AUTH.LOGIN,
    payload,
  );
  return unwrap(response.data);
}

export async function registerRequest(
  payload: RegisterPayload,
): Promise<AuthTokensResponse> {
  const response = await api.post<ApiResponse<AuthTokensResponse>>(
    ENDPOINTS.AUTH.REGISTER,
    payload,
  );
  return unwrap(response.data);
}

export async function getMeRequest(signal?: AbortSignal): Promise<AuthUser> {
  const response = await api.get<ApiResponse<AuthUser>>(ENDPOINTS.AUTH.ME, {
    signal,
  });
  return unwrap(response.data);
}

export async function logoutRequest(): Promise<null> {
  const response = await api.post<ApiResponse<null>>(ENDPOINTS.AUTH.LOGOUT);
  return unwrap(response.data);
}

export type { RefreshResponse };
