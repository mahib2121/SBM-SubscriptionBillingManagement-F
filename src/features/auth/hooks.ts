"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authKeys } from "@/lib/query-keys";
import { useMerchantStore } from "@/stores/merchant-store";

import { authApi } from "./api";
import { safeNext, selectMembership } from "./session";
import type { LoginInput, RegisterInput } from "./schemas";

/** GET /auth/me: the user and their memberships. */
export function useMe(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: authApi.me,
    staleTime: 5 * 60_000,
    retry: false,
    enabled: options?.enabled ?? true,
  });
}

/**
 * After login/register: load /auth/me, pick a merchant, and route to `next`, /dashboard or /onboarding.
 */
function usePostAuthRedirect() {
  const qc = useQueryClient();
  const router = useRouter();
  return async (next?: string | null) => {
    // Drop anything cached from a previous user before loading the new session.
    qc.clear();
    const me = await qc.fetchQuery({ queryKey: authKeys.me, queryFn: authApi.me });
    const chosen = selectMembership(me);
    const rawTarget = safeNext(next);
    const target =
      rawTarget === "/login" ||
      rawTarget.startsWith("/login?") ||
      rawTarget === "/register" ||
      rawTarget.startsWith("/register?")
        ? "/dashboard"
        : rawTarget;
    // The invitation accept page works without a membership, so honour `next` for it.
    const destination = !chosen && !target.startsWith("/invitations") ? "/onboarding" : target;
    // Hard navigation guarantees the newly-set httpOnly auth cookies hit middleware/proxy
    // and avoids any stale Next.js router-cache redirect back to /login.
    if (typeof window !== "undefined") {
      window.location.assign(destination);
      return;
    }
    router.replace(destination);
  };
}

export function useLogin() {
  const redirect = usePostAuthRedirect();
  return useMutation({
    mutationFn: async ({ values, next }: { values: LoginInput; next?: string | null }) => {
      await authApi.login(values);
      await redirect(next);
    },
  });
}

export function useRegister() {
  const redirect = usePostAuthRedirect();
  return useMutation({
    mutationFn: async ({ values, next }: { values: RegisterInput; next?: string | null }) => {
      await authApi.register(values);
      await redirect(next);
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async () => {
      try {
        await authApi.logout();
      } catch {
        // Logging out locally is still correct even if the API call fails.
      }
    },
    onSettled: () => {
      useMerchantStore.getState().clear();
      qc.clear();
      router.replace("/login");
    },
  });
}


export function useGoogleOAuth() {
  const redirect = usePostAuthRedirect();

  return useMutation({
    mutationFn: async ({
      payload,
      next,
    }: {
      payload: { idToken: string };
      next?: string | null;
    }) => {
      await authApi.googleOAuth(payload);
      await redirect(next);
    },
  });
}
