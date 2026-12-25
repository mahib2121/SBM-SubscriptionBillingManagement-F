"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authApi } from "@/features/auth/api";
import { useMerchantStore } from "@/stores/merchant-store";

import { invitationApi } from "./api";

/** Not merchant-scoped: the person may not belong to any merchant yet. */
export const invitationKeys = {
  detail: (token: string) => ["public", "invitation", token] as const,
};

export function useInvitation(token: string | null) {
  return useQuery({
    queryKey: invitationKeys.detail(token ?? ""),
    queryFn: () => invitationApi.get(token as string),
    enabled: !!token,
    retry: false,
    staleTime: 60_000,
  });
}

/**
 * Accept, then reload /auth/me, select the new merchant, clear every cached query (they belong to
 * the previous merchant) and open the dashboard (plan 6.3 step 3).
 */
export function useAcceptInvitation(token: string, invitedMerchantId: string | null) {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async () => {
      const result = await invitationApi.accept(token);
      const me = await authApi.me();
      const wanted = result.merchantId ?? invitedMerchantId;
      const membership = me.memberships.find((m) => m.merchant.id === wanted) ?? null;
      return { me, membership };
    },
    onSuccess: ({ membership }) => {
      if (membership) useMerchantStore.getState().setMerchant(membership.merchant.id, membership.role);
      // MerchantGate re-fetches /auth/me and falls back to the first membership if none was matched.
      qc.clear();
      router.replace("/dashboard");
    },
  });
}

/** Log out locally and on the API, then go to login with `next` pointing back here. */
export function useSwitchAccount(next: string) {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async () => {
      try {
        await authApi.logout();
      } catch {
        // Clearing local state is still right if the API call fails.
      }
    },
    onSettled: () => {
      useMerchantStore.getState().clear();
      qc.clear();
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    },
  });
}
