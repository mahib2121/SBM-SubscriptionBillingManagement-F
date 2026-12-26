"use client";

import Link from "next/link";
import { Plus, Repeat } from "lucide-react";

import { ClearFiltersButton } from "@/components/shared/clear-filters";
import { columnHelper, DataTable, TableLink } from "@/components/shared/data-table";
import { DateText } from "@/components/shared/date-text";
import { FilterBar } from "@/components/shared/filter-bar";
import { Money } from "@/components/shared/money";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGate } from "@/components/shared/role-gate";
import { StatusBadge } from "@/components/shared/status-badge";
import { useListParams, useSetListParams } from "@/components/shared/use-list-params";
import { Button } from "@/components/ui/button";
import { formatIntervalShort } from "@/lib/format";
import { SUBSCRIPTION_STATUSES } from "@/types/api";

import { SUBSCRIPTION_WRITE_ROLES, useSubscriptions } from "../hooks";
import type { SubscriptionListItem } from "../types";
import { CustomerCombobox } from "./customer-combobox";

const col = columnHelper<SubscriptionListItem>();
const columns = col.columns([
  col.display({
    id: "customer",
    header: "Customer",
    meta: { skeletonLines: 2 },
    cell: ({ row }) => (
      <div className="grid min-w-36 gap-0.5">
        <TableLink href={`/subscriptions/${row.original.id}`}>{row.original.customer.name}</TableLink>
        <span className="truncate text-xs text-muted-foreground">{row.original.customer.email}</span>
      </div>
    ),
  }),
  col.display({ id: "plan", header: "Plan", cell: ({ row }) => row.original.plan.name }),
  col.display({
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <div className="flex flex-col gap-1">
        <StatusBadge status={row.original.status} />
        {row.original.cancelAtPeriodEnd && <span className="text-xs text-muted-foreground">Cancels at period end</span>}
      </div>
    ),
  }),
  col.display({
    id: "amount",
    header: "Amount",
    meta: { className: "text-right" },
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        <Money amount={row.original.amount} currency={row.original.currency} />{" "}
        <span className="text-muted-foreground">{formatIntervalShort(row.original.intervalCount, row.original.interval)}</span>
      </span>
    ),
  }),
  col.display({
    id: "next",
    header: "Next billing",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => <DateText value={row.original.nextBillingAt} />,
  }),
  col.display({
    id: "started",
    header: "Started",
    meta: { className: "hidden lg:table-cell" },
    cell: ({ row }) => <DateText value={row.original.startDate} />,
  }),
]);

const EXTRA_KEYS = ["customerId"] as const;

export function SubscriptionList() {
  const params = useListParams(EXTRA_KEYS);
  const setParams = useSetListParams();
  const filters = { page: params.page, limit: params.limit, status: params.status, customerId: params.customerId };
  const q = useSubscriptions(filters);
  const filtered = !!(params.status || params.customerId);

  return (
    <div className="grid gap-4">
      <PageHeader
        title="Subscriptions"
        description="Every subscription across your customers."
        actions={
          <RoleGate allow={SUBSCRIPTION_WRITE_ROLES}>
            <Button asChild>
              <Link href="/subscriptions/new">
                <Plus />
                New subscription
              </Link>
            </Button>
          </RoleGate>
        }
      />
      <FilterBar search={false} statusOptions={SUBSCRIPTION_STATUSES} extraKeys={EXTRA_KEYS}>
        <CustomerCombobox
          className="sm:w-64"
          value={params.customerId}
          onChange={(id) => setParams({ customerId: id ?? null })}
          placeholder="All customers"
          clearable
        />
      </FilterBar>
      <DataTable
        columns={columns}
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        rowHref={(s) => `/subscriptions/${s.id}`}
        itemLabel="subscriptions"
        empty={
          filtered
            ? { title: "No matching subscriptions", description: "Try another status or customer.", action: <ClearFiltersButton /> }
            : {
                icon: Repeat,
                title: "No subscriptions yet",
                description: "Subscribe a customer to a plan to start billing.",
                action: (
                  <RoleGate allow={SUBSCRIPTION_WRITE_ROLES}>
                    <Button asChild size="sm">
                      <Link href="/subscriptions/new">
                        <Plus />
                        New subscription
                      </Link>
                    </Button>
                  </RoleGate>
                ),
              }
        }
      />
    </div>
  );
}
