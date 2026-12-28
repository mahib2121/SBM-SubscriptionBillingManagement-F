"use client";

import { useState } from "react";
import { BarChart3, Table2 } from "lucide-react";

import { EmptyState, ErrorState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export interface ChartCardProps {
  title: string;
  description?: React.ReactNode;
  headerRight?: React.ReactNode;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  /** The chart itself. */
  chart: React.ReactNode;
  /** Accessible table view of the same rows. */
  table: React.ReactNode;
}

/** Card frame for a dashboard chart with loading, error, empty and a chart/table toggle. */
export function ChartCard({
  title,
  description,
  headerRight,
  isLoading,
  error,
  onRetry,
  isEmpty,
  emptyTitle = "No data yet",
  emptyDescription,
  chart,
  table,
}: ChartCardProps) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const ready = !isLoading && !error && !isEmpty;

  return (
    <section className="surface-card flex min-w-0 flex-col gap-3.5 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="grid gap-0.5">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">{title}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        <div className="flex items-center gap-2.5">
          {headerRight}
          {ready && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setView(view === "chart" ? "table" : "chart")}
              aria-label={view === "chart" ? `Show ${title} as a table` : `Show ${title} as a chart`}
              className="h-7 gap-1.5 rounded-md border-border bg-secondary/60 px-2.5 text-xs font-medium text-foreground transition-all duration-200 hover:bg-secondary"
            >
              {view === "chart" ? <Table2 className="size-3.5" /> : <BarChart3 className="size-3.5" />}
              {view === "chart" ? "Table" : "Chart"}
            </Button>
          )}
        </div>
      </div>

      <div>
        {isLoading ? (
          <Skeleton className="h-56 w-full rounded-lg" />
        ) : error ? (
          <ErrorState title={`Could not load ${title.toLowerCase()}`} error={error} onRetry={onRetry} className="h-56" />
        ) : isEmpty ? (
          <EmptyState title={emptyTitle} description={emptyDescription} className="h-56" />
        ) : view === "chart" ? (
          <div className="h-56 w-full transition-opacity duration-300">{chart}</div>
        ) : (
          <div className="max-h-56 overflow-auto transition-opacity duration-300">{table}</div>
        )}
      </div>
    </section>
  );
}

/** Tooltip shell used by both charts. */
export function ChartTooltipBox({ title, rows }: { title: string; rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <div className="grid min-w-44 gap-1.5 rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs text-popover-foreground shadow-lg">
      <p className="font-semibold text-foreground">{title}</p>
      <div className="grid gap-1">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">{r.label}</span>
            <span className="tabular font-semibold text-foreground">{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
