"use client";

import Link from "next/link";

import { ErrorState, Money } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import type { AnalyticsSummary } from "../types";

interface TileProps {
  /** Rows the tile spans in its subgrid: label and value, plus a hint row when the group has hints. */
  rows: 2 | 3;
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  href?: string;
  large?: boolean;
  tone?: "danger";
}

/**
 * Tiles are CSS subgrids of their row, so every tile in a row shares the label, value and hint
 * tracks: equal heights, and the numbers sit on one baseline even when a label wraps.
 */
function Tile({ rows, label, value, hint, href, large, tone }: TileProps) {
  const body = (
    <>
      <p className="self-end text-sm text-muted-foreground">{label}</p>
      <p
        data-kpi-value
        className={cn(
          "tabular font-semibold tracking-tight break-words",
          large ? "text-2xl sm:text-3xl" : "text-xl",
          tone === "danger" && "text-danger",
        )}
      >
        {value}
      </p>
      {rows === 3 && <p className="text-xs text-muted-foreground">{hint}</p>}
    </>
  );
  const cls = cn(
    "grid grid-rows-subgrid gap-1 rounded-lg border bg-card p-4 shadow-xs",
    rows === 3 ? "row-span-3" : "row-span-2",
  );
  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          cls,
          "transition-colors duration-150 hover:border-primary/40 hover:bg-accent/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
        )}
      >
        {body}
      </Link>
    );
  }
  return <div className={cls}>{body}</div>;
}

const count = (n: number | undefined) => (n ?? 0).toLocaleString("en-US");

export function KpiCards({
  summary,
  isLoading,
  error,
  onRetry,
}: {
  summary: AnalyticsSummary | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}) {
  if (isLoading) {
    return (
      <div className="grid gap-3" aria-busy="true" aria-label="Loading figures">
        <div className="grid gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    );
  }
  if (error || !summary) {
    return (
      <div className="rounded-lg border bg-card">
        <ErrorState title="Could not load the summary" error={error} onRetry={onRetry} />
      </div>
    );
  }

  const s = summary;
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <Tile rows={3} label="MRR" large value={<Money amount={s.mrr} currency={s.currency} />} />
        <Tile rows={3} label="ARR" large value={<Money amount={s.arr} currency={s.currency} />} />
        <Tile
          rows={3}
          label="Overdue"
          large
          tone={s.overdueInvoices > 0 ? "danger" : undefined}
          value={<Money amount={s.overdueAmount} currency={s.currency} />}
          hint={`${count(s.overdueInvoices)} overdue ${s.overdueInvoices === 1 ? "invoice" : "invoices"}`}
          href="/invoices?status=OVERDUE"
        />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Tile rows={2} label="Active" value={count(s.activeSubscriptions)} href="/subscriptions?status=ACTIVE" />
        <Tile rows={2} label="Trialing" value={count(s.trialing)} href="/subscriptions?status=TRIALING" />
        <Tile rows={2} label="Past due" value={count(s.pastDue)} href="/subscriptions?status=PAST_DUE" />
        <Tile rows={2} label="New this month" value={count(s.newThisMonth)} />
        <Tile rows={2} label="Canceled this month" value={count(s.canceledThisMonth)} />
        <Tile rows={2} label="Renewals in 30 days" value={count(s.renewalsNext30Days)} />
      </div>
    </div>
  );
}
