"use client";

import Link from "next/link";

import { ErrorState, Money } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import type { AnalyticsSummary } from "../types";

interface TileProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  href?: string;
  large?: boolean;
  tone?: "danger";
}

function Tile({ label, value, hint, href, large, tone }: TileProps) {
  const body = (
    <>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "font-semibold tracking-tight break-words",
          large ? "text-2xl sm:text-3xl" : "text-xl",
          tone === "danger" && "text-danger",
        )}
      >
        {value}
      </p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </>
  );
  const cls = "grid content-start gap-1 rounded-lg border bg-card p-4 shadow-xs";
  if (href) {
    return (
      <Link href={href} className={cn(cls, "transition-colors hover:border-primary/40 hover:bg-accent/40")}>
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
        <Tile label="MRR" large value={<Money amount={s.mrr} currency={s.currency} />} />
        <Tile label="ARR" large value={<Money amount={s.arr} currency={s.currency} />} />
        <Tile
          label="Overdue"
          large
          tone={s.overdueInvoices > 0 ? "danger" : undefined}
          value={<Money amount={s.overdueAmount} currency={s.currency} />}
          hint={`${count(s.overdueInvoices)} overdue ${s.overdueInvoices === 1 ? "invoice" : "invoices"}`}
          href="/invoices?status=OVERDUE"
        />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Tile label="Active" value={count(s.activeSubscriptions)} href="/subscriptions?status=ACTIVE" />
        <Tile label="Trialing" value={count(s.trialing)} href="/subscriptions?status=TRIALING" />
        <Tile label="Past due" value={count(s.pastDue)} href="/subscriptions?status=PAST_DUE" />
        <Tile label="New this month" value={count(s.newThisMonth)} />
        <Tile label="Canceled this month" value={count(s.canceledThisMonth)} />
        <Tile label="Renewals in 30 days" value={count(s.renewalsNext30Days)} />
      </div>
    </div>
  );
}
