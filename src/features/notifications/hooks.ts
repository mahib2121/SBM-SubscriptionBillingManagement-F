"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";

import { notificationsApi } from "./api";

export const notificationKeys = {
  all: (m: MerchantKey) => mk(m, "notifications"),
};

const storageKey = (merchantId: string) => `ledgerly-seen-alerts:${merchantId}`;

function readSeen(merchantId: string): string[] {
  try {
    const raw = window.localStorage.getItem(storageKey(merchantId));
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

/** Live bell alerts for the active merchant, with read state kept in localStorage. */
export function useNotifications() {
  const merchantId = useMerchantKey();
  const [seen, setSeen] = useState<string[]>([]);

  useEffect(() => {
    // Reload read state whenever the active business changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSeen(merchantId ? readSeen(merchantId) : []);
  }, [merchantId]);

  const query = useQuery({
    queryKey: notificationKeys.all(merchantId),
    queryFn: notificationsApi.list,
    enabled: !!merchantId,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  });

  const persist = useCallback(
    (ids: string[]) => {
      if (!merchantId) return;
      // Keep only a bounded list so storage never grows forever.
      const next = ids.slice(-200);
      setSeen(next);
      try {
        window.localStorage.setItem(storageKey(merchantId), JSON.stringify(next));
      } catch {
        /* storage unavailable: read state just stays in memory */
      }
    },
    [merchantId],
  );

  const items = useMemo(
    () => (query.data ?? []).map((a) => ({ ...a, unread: !seen.includes(a.id) })),
    [query.data, seen],
  );
  const unreadCount = items.filter((i) => i.unread).length;

  const markRead = useCallback(
    (id: string) => {
      if (!seen.includes(id)) persist([...seen, id]);
    },
    [seen, persist],
  );

  const markAllRead = useCallback(() => {
    persist(Array.from(new Set([...seen, ...(query.data ?? []).map((a) => a.id)])));
  }, [seen, query.data, persist]);

  return { items, unreadCount, markRead, markAllRead };
}
