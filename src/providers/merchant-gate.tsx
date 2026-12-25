"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";

import { ErrorState } from "@/components/shared/error-state";
import { FullPageSkeleton } from "@/components/shared/page-skeleton";
import { useMe } from "@/features/auth/hooks";
import { selectMembership } from "@/features/auth/session";
import { getApiError } from "@/lib/errors";
import { useMerchantStore } from "@/stores/merchant-store";

/**
 * Session bootstrap for the dashboard (plan 3.1):
 * - loads /auth/me
 * - no memberships → /onboarding
 * - makes sure the stored merchant id is one of the memberships (else the first) and the role matches
 * Children render only once a valid merchant is selected, so every query has an X-Merchant-Id.
 */
export function MerchantGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const me = useMe();
  const merchantId = useMerchantStore((s) => s.merchantId);
  const role = useMerchantStore((s) => s.role);

  const valid = useMemo(() => {
    if (!me.data) return false;
    return me.data.memberships.some((m) => m.merchant.id === merchantId && m.role === role);
  }, [me.data, merchantId, role]);

  useEffect(() => {
    if (!me.data) return;
    if (me.data.memberships.length === 0) {
      router.replace("/onboarding");
      return;
    }
    if (!valid) selectMembership(me.data);
  }, [me.data, valid, router]);

  useEffect(() => {
    if (me.error && getApiError(me.error).status === 401) {
      const here = window.location.pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(here)}`);
    }
  }, [me.error, router]);

  if (me.error && getApiError(me.error).status !== 401) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <ErrorState
          title="Could not load your account"
          error={me.error}
          onRetry={() => void me.refetch()}
          className="max-w-md"
        />
      </div>
    );
  }

  if (!me.data || !valid) return <FullPageSkeleton />;

  return <>{children}</>;
}
