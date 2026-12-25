"use client";

import { useState } from "react";
import { BarChart3, Table2 } from "lucide-react";

import { EmptyState, ErrorState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export interface ChartCardProps {
  title: string;
  description?: React.ReactNode;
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
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {ready && (
          <CardAction>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setView(view === "chart" ? "table" : "chart")}
              aria-label={view === "chart" ? `Show ${title} as a table` : `Show ${title} as a chart`}
            >
              {view === "chart" ? <Table2 /> : <BarChart3 />}
              {view === "chart" ? "Table" : "Chart"}
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : error ? (
          <ErrorState title={`Could not load ${title.toLowerCase()}`} error={error} onRetry={onRetry} className="h-64" />
        ) : isEmpty ? (
          <EmptyState title={emptyTitle} description={emptyDescription} className="h-64" />
        ) : view === "chart" ? (
          <div className="h-64 w-full">{chart}</div>
        ) : (
          <div className="max-h-64 overflow-auto">{table}</div>
        )}
      </CardContent>
    </Card>
  );
}

/** Tooltip shell used by both charts. */
export function ChartTooltipBox({ title, rows }: { title: string; rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <div className="grid min-w-44 gap-1.5 rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-medium">{title}</p>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">{r.label}</span>
          <span className="tabular font-medium">{r.value}</span>
        </div>
      ))}
    </div>
  );
}
