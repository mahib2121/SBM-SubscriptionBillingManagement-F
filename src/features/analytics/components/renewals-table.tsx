"use client";

import { CalendarClock } from "lucide-react";

import { DataTable, DateText, Money, StatusBadge, TableLink, columnHelper, useListParams } from "@/components/shared";
import { formatIntervalShort } from "@/lib/format";

import { useUpcomingRenewals } from "../hooks";
import type { UpcomingRenewal } from "../types";

const col = columnHelper<UpcomingRenewal>();
const columns = col.columns([
  col.display({
    id: "customer",
    header: "Customer",
    cell: ({ row }) => (
      <div className="grid min-w-0">
        <TableLink href={`/subscriptions/${row.original.id}`}>{row.original.customer.name}</TableLink>
        {row.original.customer.email && (
          <span className="truncate text-xs text-muted-foreground">{row.original.customer.email}</span>
        )}
      </div>
    ),
  }),
  col.display({ id: "plan", header: "Plan", cell: ({ row }) => row.original.plan.name }),
  col.display({ id: "status", header: "Status", cell: ({ row }) => <StatusBadge status={row.original.status} /> }),
  col.display({
    id: "amount",
    header: "Amount",
    meta: { className: "text-right" },
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        <Money amount={row.original.amount} currency={row.original.currency} />{" "}
        <span className="text-xs text-muted-foreground">
          {formatIntervalShort(row.original.intervalCount, row.original.interval)}
        </span>
      </span>
    ),
  }),
  col.display({
    id: "next",
    header: "Bills on",
    cell: ({ row }) => <DateText value={row.original.nextBillingAt} />,
  }),
]);

export function RenewalsTable() {
  const params = useListParams();
  const q = useUpcomingRenewals({ days: 30, page: params.page, limit: params.limit });

  return (
    <section
      className="surface-card grid gap-3 p-4"
      aria-labelledby="renewals-heading"
    >
      <div className="grid gap-0.5">
        <h2 id="renewals-heading" className="text-sm font-semibold tracking-tight text-foreground">
          Upcoming renewals
        </h2>
        <p className="text-xs text-muted-foreground">
          Subscriptions that bill in the next 30 days, soonest first.
        </p>
      </div>
      <DataTable
        columns={columns}
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        rowHref={(r) => `/subscriptions/${r.id}`}
        itemLabel="renewals"
        empty={{
          icon: CalendarClock,
          title: "No renewals in the next 30 days",
          description: "Subscriptions due to bill soon will show here.",
        }}
      />
    </section>
  );
}
