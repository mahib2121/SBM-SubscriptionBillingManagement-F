"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authApi } from "@/features/auth/api";
import { selectMembership } from "@/features/auth/session";
import { authKeys } from "@/lib/query-keys";

import { onboardingApi } from "./api";
import type { CreateMerchantInput } from "./schemas";

export function useCreateMerchant() {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async (values: CreateMerchantInput) => {
      const merchant = await onboardingApi.createMerchant(values);
      const me = await qc.fetchQuery({ queryKey: authKeys.me, queryFn: authApi.me, staleTime: 0 });
      selectMembership(me, merchant?.id);
      return merchant;
    },
    onSuccess: () => {
      router.replace("/dashboard");
    },
  });
}
