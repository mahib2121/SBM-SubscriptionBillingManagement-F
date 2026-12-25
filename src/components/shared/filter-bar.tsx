"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { humanizeEnum } from "@/lib/format";
import { cn } from "@/lib/utils";

import { useListParams, useSetListParams } from "./use-list-params";

const ALL = "__all__";

export interface FilterOption {
  value: string;
  label?: string;
}

export interface FilterBarProps {
  /** Show the debounced search box (writes `search`). Default true. */
  search?: boolean;
  searchPlaceholder?: string;
  /** Status options; pass an enum array or `{ value, label }[]`. Writes `status`. */
  statusOptions?: readonly (string | FilterOption)[];
  statusLabel?: string;
  /** Show from / to date inputs (YYYY-MM-DD). Writes `from` and `to`. */
  dateRange?: boolean;
  /** Extra filter controls (use useSetListParams inside them). */
  children?: React.ReactNode;
  /** Extra URL keys that the "Clear" button should also remove. */
  extraKeys?: readonly string[];
  className?: string;
}

/** Search, status and date filters synced to URL params. Any change resets `page` to 1. */
export function FilterBar({
  search = true,
  searchPlaceholder = "Search",
  statusOptions,
  statusLabel = "Status",
  dateRange = false,
  children,
  extraKeys = [],
  className,
}: FilterBarProps) {
  const params = useListParams(extraKeys);
  const setParams = useSetListParams();

  // Debounced search box; local state mirrors the URL when it changes elsewhere (e.g. Clear).
  const urlSearch = params.search ?? "";
  const [term, setTerm] = useState(urlSearch);
  const [lastPushed, setLastPushed] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    if (urlSearch !== lastPushed) setTerm(urlSearch);
  }

  useEffect(() => {
    const trimmed = term.trim();
    if (trimmed === urlSearch) return;
    const t = setTimeout(() => {
      setLastPushed(trimmed);
      setParams({ search: trimmed || null });
    }, 300);
    return () => clearTimeout(t);
  }, [term, urlSearch, setParams]);

  const options: FilterOption[] = (statusOptions ?? []).map((o) => (typeof o === "string" ? { value: o } : o));

  const extraValues = extraKeys.map((k) => (params as Record<string, unknown>)[k]).filter(Boolean);
  const hasFilters = !!(params.search || params.status || params.from || params.to || extraValues.length);

  const clearAll = () => {
    setLastPushed("");
    setTerm("");
    const updates: Record<string, null> = { search: null, status: null, from: null, to: null };
    for (const k of extraKeys) updates[k] = null;
    setParams(updates);
  };

  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center", className)}>
      {search && (
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="pl-8"
          />
        </div>
      )}
      {options.length > 0 && (
        <Select
          value={params.status ?? ALL}
          onValueChange={(v) => setParams({ status: v === ALL ? null : v })}
        >
          <SelectTrigger className="w-full sm:w-44" aria-label={statusLabel}>
            <SelectValue placeholder={statusLabel} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            {options.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label ?? humanizeEnum(o.value)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {dateRange && (
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={params.from ?? ""}
            max={params.to}
            onChange={(e) => setParams({ from: e.target.value || null })}
            aria-label="From date"
            className="w-full sm:w-40"
          />
          <span className="text-sm text-muted-foreground">to</span>
          <Input
            type="date"
            value={params.to ?? ""}
            min={params.from}
            onChange={(e) => setParams({ to: e.target.value || null })}
            aria-label="To date"
            className="w-full sm:w-40"
          />
        </div>
      )}
      {children}
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="self-start sm:self-auto">
          <X />
          Clear
        </Button>
      )}
    </div>
  );
}
