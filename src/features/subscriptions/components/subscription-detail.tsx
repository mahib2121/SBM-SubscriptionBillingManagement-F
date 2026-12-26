"use client";

import Link from "next/link";
import { CalendarClock, FileText, History, Info } from "lucide-react";

import { columnHelper, DataTable, TableLink } from "@/components/shared/data-table";
import { DateText } from "@/components/shared/date-text";
import { DescriptionList, DetailRow } from "@/components/shared/description-list";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Money } from "@/components/shared/money";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/page-skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getApiError } from "@/lib/errors";
import { formatInterval, formatIntervalShort, humanizeEnum } from "@/lib/format";

import { useActivePlans, useSubscription } from "../hooks";
import type { SubscriptionDetail as SubscriptionDetailType, SubscriptionEvent, SubscriptionInvoice } from "../types";
import { SubscriptionActions } from "./subscription-actions";

const invCol = columnHelper<SubscriptionInvoice>();
const invoiceColumns = invCol.columns([
  invCol.display({
    id: "number",
    header: "Number",
    cell: ({ row }) => <TableLink href={`/invoices/${row.original.id}`}>{row.original.number}</TableLink>,
  }),
  invCol.display({ id: "status", header: "Status", cell: ({ row }) => <StatusBadge status={row.original.status} /> }),
  invCol.display({
    id: "total",
    header: "Total",
    meta: { className: "text-right" },
    cell: ({ row }) => <Money amount={row.original.total} currency={row.original.currency} />,
  }),
  invCol.display({
    id: "paid",
    header: "Paid",
    meta: { className: "hidden text-right sm:table-cell" },
    cell: ({ row }) => <Money amount={row.original.amountPaid} currency={row.original.currency} />,
  }),
  invCol.display({
    id: "due",
    header: "Due",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => <DateText value={row.original.dueDate} />,
  }),
]);

export function SubscriptionDetail({ id }: { id: string }) {
  const q = useSubscription(id);

  if (q.isLoading) return <DetailSkeleton />;
  if (q.error || !q.data) {
    const notFound = getApiError(q.error).status === 404;
    return (
      <div className="grid gap-4">
        <PageHeader
          title="Subscription"
          breadcrumb={[{ label: "Subscriptions", href: "/subscriptions" }, { label: "Subscription" }]}
        />
        <Card>
          <ErrorState
            title={notFound ? "Subscription not found" : "Could not load this subscription"}
            description={notFound ? "It may belong to another business." : undefined}
            error={q.error}
            onRetry={notFound ? undefined : () => q.refetch()}
          />
        </Card>
      </div>
    );
  }

  const s = q.data;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={s.customer.name}
        breadcrumb={[{ label: "Subscriptions", href: "/subscriptions" }, { label: s.customer.name }]}
        actions={<SubscriptionActions sub={s} />}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <StatusBadge status={s.status} />
          <span>
            <Link href={`/plans/${s.planId}`} className="font-medium hover:text-primary hover:underline">
              {s.plan.name}
            </Link>
          </span>
          <span className="whitespace-nowrap">
            <Money amount={s.amount} currency={s.currency} className="font-medium" />{" "}
            <span className="text-muted-foreground">{formatIntervalShort(s.intervalCount, s.interval)}</span>
          </span>
          <span className="text-muted-foreground">
            Next billing: <DateText value={s.nextBillingAt} className="text-foreground" />
          </span>
        </div>
      </PageHeader>

      <Banners sub={s} />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <DescriptionList>
              <DetailRow label="Customer">
                <Link href={`/customers/${s.customerId}`} className="font-medium hover:text-primary hover:underline">
                  {s.customer.name}
                </Link>
                <div className="break-all text-muted-foreground">{s.customer.email}</div>
              </DetailRow>
              <DetailRow label="Plan">
                <Link href={`/plans/${s.planId}`} className="font-medium hover:text-primary hover:underline">
                  {s.plan.name}
                </Link>
              </DetailRow>
              <DetailRow label="Price">
                <Money amount={s.amount} currency={s.currency} /> {formatInterval(s.intervalCount, s.interval)}
              </DetailRow>
              <DetailRow label="Setup fee">
                {s.setupFee && s.setupFee !== "0.00" ? <Money amount={s.setupFee} currency={s.currency} /> : "None"}
              </DetailRow>
              <DetailRow label="Started">
                <DateText value={s.startDate} />
              </DetailRow>
              <DetailRow label="Trial ends">{s.trialEnd ? <DateText value={s.trialEnd} /> : null}</DetailRow>
              <DetailRow label="Current period">
                <DateText value={s.currentPeriodStart} /> – <DateText value={s.currentPeriodEnd} />
              </DetailRow>
              <DetailRow label="Billing day">
                <span className="tabular">{s.billingAnchorDay}</span>
              </DetailRow>
              {s.pausedAt && (
                <DetailRow label="Paused">
                  <DateText value={s.pausedAt} withTime />
                </DetailRow>
              )}
              {s.canceledAt && (
                <DetailRow label="Canceled">
                  <DateText value={s.canceledAt} withTime />
                </DetailRow>
              )}
              {s.cancelReason && (
                <DetailRow label="Cancel reason" className="sm:col-span-2">
                  <span className="whitespace-pre-line">{s.cancelReason}</span>
                </DetailRow>
              )}
            </DescriptionList>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <Timeline events={s.events ?? []} />
          </CardContent>
        </Card>
      </div>

      <section className="grid gap-3">
        <h2 className="text-base font-semibold">Invoices</h2>
        <DataTable
          columns={invoiceColumns}
          data={s.invoices ?? []}
          rowHref={(i) => `/invoices/${i.id}`}
          empty={{
            icon: FileText,
            title: "No invoices yet",
            description: s.trialEnd && s.status === "TRIALING" ? "The first invoice is created when the trial ends." : "Invoices appear when this subscription bills.",
          }}
        />
      </section>
    </div>
  );
}

function Banners({ sub }: { sub: SubscriptionDetailType }) {
  const plans = useActivePlans({ enabled: !!sub.pendingPlanId && !sub.pendingPlan });
  const pendingName =
    sub.pendingPlan?.name ?? plans.data?.find((p) => p.id === sub.pendingPlanId)?.name ?? "another plan";

  if (!sub.cancelAtPeriodEnd && !sub.pendingPlanId) return null;
  return (
    <div className="grid gap-2">
      {sub.cancelAtPeriodEnd && (
        <div role="status" className="flex items-start gap-2 rounded-lg border border-warning/25 bg-warning-soft p-3 text-sm text-warning">
          <CalendarClock className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Cancels on <DateText value={sub.currentPeriodEnd} className="font-medium" />. No further invoices after that.
          </span>
        </div>
      )}
      {sub.pendingPlanId && (
        <div role="status" className="flex items-start gap-2 rounded-lg border border-info/20 bg-info-soft p-3 text-sm text-info">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Switches to <span className="font-medium">{pendingName}</span> on{" "}
            <DateText value={sub.nextBillingAt ?? sub.currentPeriodEnd} className="font-medium" />.
          </span>
        </div>
      )}
    </div>
  );
}

const ISO_RE = /^\d{4}-\d{2}-\d{2}T/;

function MetaValue({ value }: { value: unknown }) {
  if (typeof value === "string" && ISO_RE.test(value)) return <DateText value={value} />;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return <>{String(value)}</>;
  return null;
}

function Timeline({ events }: { events: SubscriptionEvent[] }) {
  if (events.length === 0) {
    return <EmptyState icon={History} title="No events yet" className="py-6" />;
  }
  const sorted = [...events].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  return (
    <ol className="relative grid gap-5 border-l pl-5">
      {sorted.map((e) => {
        const meta = Object.entries(e.meta ?? {}).filter(
          ([, v]) => typeof v === "string" || typeof v === "number" || typeof v === "boolean",
        );
        return (
          <li key={e.id} className="relative grid gap-1">
            <span className="absolute top-1.5 -left-[25px] size-2.5 rounded-full border-2 border-card bg-primary" aria-hidden />
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">{humanizeEnum(e.type)}</span>
              {e.toStatus && e.toStatus !== e.fromStatus && (
                <span className="text-xs text-muted-foreground">
                  {e.fromStatus ? `${humanizeEnum(e.fromStatus)} → ` : "→ "}
                  {humanizeEnum(e.toStatus)}
                </span>
              )}
            </div>
            <DateText value={e.occurredAt} withTime className="text-xs text-muted-foreground" />
            {meta.length > 0 && (
              <dl className="grid gap-0.5 text-xs text-muted-foreground">
                {meta.map(([k, v]) => (
                  <div key={k} className="flex flex-wrap gap-1">
                    <dt>{humanizeEnum(k.replace(/([a-z])([A-Z])/g, "$1_$2"))}:</dt>
                    <dd className="break-words text-foreground">
                      <MetaValue value={v} />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        );
      })}
    </ol>
  );
}
