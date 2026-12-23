"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const DEFAULT_LIMIT = 10;

export function useListParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const page = useMemo(() => {
    const parsed = Number(searchParams.get("page"));
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
  }, [searchParams]);

  const limit = useMemo(() => {
    const parsed = Number(searchParams.get("limit"));
    return Number.isInteger(parsed) && parsed > 0 && parsed <= 100
      ? parsed
      : DEFAULT_LIMIT;
  }, [searchParams]);

  const search = searchParams.get("search") ?? "";

  const replace = useCallback(
    (next: URLSearchParams) => {
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  const buildNext = useCallback(() => {
    const next = new URLSearchParams(searchParams.toString());
    return next;
  }, [searchParams]);

  const setFilter = useCallback(
    (key: string, value: string) => {
      const next = buildNext();
      if (!value || value === "ALL") next.delete(key);
      else next.set(key, value);
      next.delete("page");
      next.delete("new");
      replace(next);
    },
    [buildNext, replace],
  );

  const setSearch = useCallback(
    (value: string) => {
      const next = buildNext();
      if (value) next.set("search", value);
      else next.delete("search");
      next.delete("page");
      next.delete("new");
      replace(next);
    },
    [buildNext, replace],
  );

  const setPage = useCallback(
    (value: number) => {
      const next = buildNext();
      if (value <= 1) next.delete("page");
      else next.set("page", String(value));
      next.delete("new");
      replace(next);
    },
    [buildNext, replace],
  );

  const resetFilters = useCallback(() => {
    const next = buildNext();
    for (const key of Array.from(next.keys())) {
      if (key !== "limit") next.delete(key);
    }
    replace(next);
  }, [buildNext, replace]);

  const filter = useCallback(
    (key: string) => searchParams.get(key) ?? "",
    [searchParams],
  );

  const filters = useMemo(() => {
    const result: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      // "new" is a UI control that opens a create sheet, not a list filter.
      if (key !== "page" && key !== "limit" && key !== "new") result[key] = value;
    });
    return result;
  }, [searchParams]);

  const hasFilters = Object.keys(filters).length > 0;

  return {
    page,
    limit,
    search,
    filters,
    filter,
    hasFilters,
    setFilter,
    setSearch,
    setPage,
    resetFilters,
  };
}
