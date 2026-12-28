import { api, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

import type { AuthResult, Me } from "./types";
import type { LoginInput, RegisterInput } from "./schemas";

export const authApi = {
  register: (body: RegisterInput) =>
    unwrap(
      api.post<ApiResponse<AuthResult>>("/auth/register", {
        ...body,
        phone: body.phone ? body.phone : undefined,
      }),
    ),
  login: (body: LoginInput) => unwrap(api.post<ApiResponse<AuthResult>>("/auth/login", body)),
  googleOAuth: (body: { idToken: string }) => unwrap(api.post<ApiResponse<AuthResult>>("/auth/google", body)),
  me: () => unwrap(api.get<ApiResponse<Me>>("/auth/me")),
  refresh: () => unwrap(api.post<ApiResponse<{ accessToken: string; refreshToken: string }>>("/auth/refresh-token")),
  logout: () => unwrap(api.post<ApiResponse<null>>("/auth/logout")),
};
