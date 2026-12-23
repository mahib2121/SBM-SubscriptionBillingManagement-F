"use client";

import {
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import type { MerchantMembership } from "@/modules/auth/types/auth.types";
import type { Role } from "@/lib/permissions/capabilities";

const STORAGE_KEY = "sbm.selectedMerchantId";

interface MerchantContextValue {
  merchantId: string | null;
  membership: MerchantMembership | null;
  merchants: MerchantMembership[];
  role: Role | null;
  isReady: boolean;
  switchMerchant: (merchantId: string) => void;
}

const MerchantContext = createContext<MerchantContextValue | null>(null);

function readStoredMerchantId(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function pickMerchantId(
  memberships: MerchantMembership[],
  preferredId: string | null,
  storedId: string | null,
): string | null {
  if (memberships.length === 0) return null;
  if (preferredId && memberships.some((item) => item.merchant.id === preferredId)) {
    return preferredId;
  }
  if (storedId && memberships.some((item) => item.merchant.id === storedId)) {
    return storedId;
  }
  return memberships[0].merchant.id;
}

export function MerchantProvider({ children }: { children: ReactNode }) {
  const { memberships, status } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [storedId, setStoredId] = useState<string | null>(() => readStoredMerchantId());
  const [lastKey, setLastKey] = useState("");

  const activeMemberships = useMemo(
    () => memberships.filter((membership) => membership.merchant.isActive),
    [memberships],
  );

  const membershipKey =
    status === "authenticated"
      ? activeMemberships.map((item) => item.merchant.id).join("|")
      : "";

  if (membershipKey !== lastKey) {
    setLastKey(membershipKey);
    setSelectedId(pickMerchantId(activeMemberships, selectedId, storedId));
  }

  const switchMerchant = useCallback(
    (nextMerchantId: string) => {
      if (!activeMemberships.some((item) => item.merchant.id === nextMerchantId)) {
        return;
      }
      if (nextMerchantId === selectedId) return;

      void queryClient.cancelQueries();
      queryClient.clear();
      setSelectedId(nextMerchantId);
      setStoredId(nextMerchantId);
      try {
        window.localStorage.setItem(STORAGE_KEY, nextMerchantId);
      } catch {
        // Persisting the preferred merchant is optional.
      }
      if (window.location.pathname !== "/dashboard") {
        router.replace("/dashboard");
      }
    },
    [activeMemberships, queryClient, router, selectedId],
  );

  const membership = useMemo(
    () =>
      activeMemberships.find((item) => item.merchant.id === selectedId) ?? null,
    [activeMemberships, selectedId],
  );

  const value = useMemo<MerchantContextValue>(
    () => ({
      merchantId: selectedId,
      membership,
      merchants: activeMemberships,
      role: membership?.role ?? null,
      isReady:
        status === "authenticated" &&
        (activeMemberships.length === 0 || membership !== null),
      switchMerchant,
    }),
    [activeMemberships, membership, selectedId, status, switchMerchant],
  );

  return <MerchantContext value={value}>{children}</MerchantContext>;
}

export function useMerchant(): MerchantContextValue {
  const context = use(MerchantContext);
  if (!context) {
    throw new Error("useMerchant must be used inside MerchantProvider");
  }
  return context;
}

export function useRequiredMerchantId(): string {
  const { merchantId } = useMerchant();
  if (!merchantId) {
    throw new Error("A merchant must be selected before using merchant queries");
  }
  return merchantId;
}
