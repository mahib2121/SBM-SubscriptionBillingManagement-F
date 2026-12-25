"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

/** Filters every list page shares. All values come from the URL. */
export interface ListParams {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  /** YYYY-MM-DD */
  from?: string;
  /** YYYY-MM-DD */
  to?: string;
}

function toPositiveInt(value: string | null, fallback: number, max?: number): number {
  const n = value ? Number.parseInt(value, 10) : NaN;
  if (!Number.isFinite(n) || n < 1) return fallback;
  return max ? Math.min(n, max) : n;
}

/**
 * Read list filters from the URL.
 * Pass extra keys to read feature-specific params too:
 *   const params = useListParams(["customerId", "interval"]);
 *   params.customerId // string | undefined
 * The returned object is memoised on the URL, so it is safe to put in a query key.
 */
export function useListParams<K extends string = never>(
  extraKeys: readonly K[] = [],
): ListParams & Partial<Record<K, string>> {
  const sp = useSearchParams();
  const extraSig = extraKeys.join(",");
  const spString = sp.toString();
  return useMemo(() => {
    const params = new URLSearchParams(spString);
    const out: Record<string, string | number> = {
      page: toPositiveInt(params.get("page"), 1),
      limit: toPositiveInt(params.get("limit"), DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE),
    };
    for (const key of ["search", "status", "from", "to"] as const) {
      const v = params.get(key);
      if (v) out[key] = v;
    }
    for (const key of extraSig ? extraSig.split(",") : []) {
      const v = params.get(key);
      if (v) out[key] = v;
    }
    return out as unknown as ListParams & Partial<Record<K, string>>;
  }, [spString, extraSig]);
}

export type ParamUpdates = Record<string, string | number | null | undefined>;

/**
 * Returns a function that merges updates into the URL query string.
 * null / undefined / "" removes a key. Filter changes reset `page` unless `resetPage: false`.
 */
export function useSetListParams() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  return useCallback(
    (updates: ParamUpdates, options: { resetPage?: boolean } = {}) => {
      const next = new URLSearchParams(sp.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === "") next.delete(key);
        else next.set(key, String(value));
      }
      const resetPage = options.resetPage ?? !("page" in updates);
      if (resetPage) next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, sp],
  );
}
