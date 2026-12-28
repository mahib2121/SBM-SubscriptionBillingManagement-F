"use client";

import { ArrowDown, ArrowUp, CircleAlert, Minus } from "lucide-react";
import Link from "next/link";

import { ErrorState, Money } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import type { AnalyticsSummary } from "../types";

type BadgeTone = "success" | "danger" | "neutral";

interface TileProps {
  /** Rows the tile spans in its subgrid: label and value, plus a hint row when the group has hints. */
  rows: 2 | 3;
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  badge?: string;
  badgeTone?: BadgeTone;
  showTrendIcon?: boolean;
  href?: string;
  large?: boolean;
  tone?: "danger";
}

function TrendIcon({ tone }: { tone: BadgeTone }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded-full",
        tone === "success" && "bg-success-soft text-success",
        tone === "danger" && "bg-danger-soft text-danger",
        tone === "neutral" && "bg-neutral-soft text-muted-foreground",
      )}
    >
      {tone === "success" ? (
        <ArrowUp className="size-3 stroke-[2.5]" />
      ) : tone === "danger" ? (
        <ArrowDown className="size-3 stroke-[2.5]" />
      ) : (
        <Minus className="size-3 stroke-[2.5]" />
      )}
    </span>
  );
}

/**
 * Tiles are CSS subgrids of their row, so every tile in a row shares the label, value and hint
 * tracks: equal heights, and the numbers sit on one baseline even when a label wraps.
 */
function Tile({
  rows,
  label,
  value,
  hint,
  badge,
  badgeTone = "neutral",
  showTrendIcon = false,
  href,
  large,
  tone,
}: TileProps) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2 self-end">
        <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
        {badge && (
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-tight tabular",
              badgeTone === "success" && "bg-success-soft text-success",
              badgeTone === "danger" && "bg-danger-soft text-danger",
              badgeTone === "neutral" && "bg-neutral-soft text-muted-foreground",
            )}
          >
            {badgeTone === "danger" && large && <CircleAlert className="size-3" aria-hidden />}
            {badge}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <p
          data-kpi-value
          className={cn(
            "tabular font-semibold tracking-tight break-words text-foreground",
            large ? "text-2xl leading-tight sm:text-[1.65rem]" : "text-xl leading-tight",
            tone === "danger" && "text-danger",
          )}
        >
          {value}
        </p>
        {showTrendIcon && <TrendIcon tone={badgeTone} />}
      </div>
      {rows === 3 && (
        <p className="text-xs text-muted-foreground">
          {hint ?? "\u00A0"}
        </p>
      )}
    </>
  );

  const cls = cn(
    "surface-card grid grid-rows-subgrid gap-1.5",
    rows === 3 ? "row-span-3 p-3.5" : "row-span-2 p-3",
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          cls,
          "hover:-translate-y-0.5 hover:border-primary/45 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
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
      <div className="grid gap-2.5" aria-busy="true" aria-label="Loading figures">
        <div className="grid gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[100px] rounded-[10px]" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[74px] rounded-[10px]" />
          ))}
        </div>
      </div>
    );
  }
  if (error || !summary) {
    return (
      <div className="surface-card">
        <ErrorState title="Could not load the summary" error={error} onRetry={onRetry} />
      </div>
    );
  }

  const s = summary;
  const hasOverdue = s.overdueInvoices > 0;
  const netNew = s.newThisMonth - s.canceledThisMonth;

  return (
    <div className="grid gap-2.5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Tile
          rows={3}
          label="MRR"
          large
          badge={s.currency}
          badgeTone={netNew >= 0 ? "success" : "neutral"}
          showTrendIcon={s.activeSubscriptions > 0}
          value={<Money amount={s.mrr} currency={s.currency} />}
          hint="Monthly recurring revenue"
        />
        <Tile
          rows={3}
          label="ARR"
          large
          badge="Annualized"
          badgeTone="neutral"
          showTrendIcon={s.activeSubscriptions > 0}
          value={<Money amount={s.arr} currency={s.currency} />}
          hint="Projected 12-month run rate"
        />
        <Tile
          rows={3}
          label="Overdue"
          large
          badge={hasOverdue ? `${count(s.overdueInvoices)} due` : "Clear"}
          badgeTone={hasOverdue ? "danger" : "success"}
          showTrendIcon
          tone={hasOverdue ? "danger" : undefined}
          value={<Money amount={s.overdueAmount} currency={s.currency} />}
          hint={`${count(s.overdueInvoices)} overdue ${s.overdueInvoices === 1 ? "invoice" : "invoices"}`}
          href="/invoices?status=OVERDUE"
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
        <Tile
          rows={2}
          label="Active"
          value={count(s.activeSubscriptions)}
          badgeTone="success"
          href="/subscriptions?status=ACTIVE"
        />
        <Tile
          rows={2}
          label="Trialing"
          value={count(s.trialing)}
          href="/subscriptions?status=TRIALING"
        />
        <Tile
          rows={2}
          label="Past due"
          value={count(s.pastDue)}
          tone={s.pastDue > 0 ? "danger" : undefined}
          href="/subscriptions?status=PAST_DUE"
        />
        <Tile rows={2} label="New this month" value={count(s.newThisMonth)} />
        <Tile rows={2} label="Canceled this month" value={count(s.canceledThisMonth)} />
        <Tile rows={2} label="Renewals in 30 days" value={count(s.renewalsNext30Days)} />
      </div>
    </div>
  );
}
