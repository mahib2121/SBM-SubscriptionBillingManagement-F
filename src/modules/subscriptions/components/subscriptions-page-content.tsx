"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, MoreHorizontal, Plus, Repeat2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { FilterSelect } from "@/components/shared/filter-select";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { PermissionGate } from "@/components/shared/permission-gate";
import { useListParams } from "@/hooks/use-list-params";
import { useCreateSheetParam } from "@/hooks/use-create-sheet-param";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDate } from "@/lib/format/dates";
import { formatMoney } from "@/lib/format/money";
import { STATUS_LABELS, SUBSCRIPTION_STATUSES } from "@/lib/constants";
import { useSubscriptions } from "@/modules/subscriptions/hooks/use-subscriptions";
import { SubscriptionFormSheet } from "@/modules/subscriptions/components/subscription-form-sheet";
import type { Subscription } from "@/modules/subscriptions/types/subscriptions.types";

function cadence(subscription: Subscription): string {
  const interval =
    STATUS_LABELS[subscription.interval]?.toLowerCase() ??
    subscription.interval.toLowerCase();
  const unit = subscription.intervalCount === 1 ? interval : `${interval}s`;
  return `${formatMoney(subscription.amount, subscription.currency)} / ${subscription.intervalCount > 1 ? `${subscription.intervalCount} ` : ""}${unit}`;
}

export function SubscriptionsPageContent() {
  const router = useRouter();
  const list = useListParams();
  const status = list.filter("status");
  const query = useSubscriptions({
    page: list.page,
    limit: list.limit,
    search: list.search || undefined,
    status: status || undefined,
  });
  const { open: formOpen, onOpenChange: setFormOpen } = useCreateSheetParam();

  const columns: DataTableColumn<Subscription>[] = [
    {
      id: "subscription",
      header: "Subscription",
      cell: (subscription) => (
        <div className="min-w-[210px]">
          <Link
            href={`/subscriptions/${subscription.id}`}
            onClick={(event) => event.stopPropagation()}
            className="font-medium text-zinc-900 hover:text-primary hover:underline"
          >
            {subscription.plan?.name ?? "Subscription"}
          </Link>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {subscription.customer?.name ?? "Customer"}
            {subscription.customer?.email ? ` · ${subscription.customer.email}` : ""}
          </p>
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (subscription) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={subscription.status} />
          {subscription.cancelAtPeriodEnd && subscription.status !== "CANCELED" ? (
            <span className="text-[11px] text-amber-700">Cancels at period end</span>
          ) : null}
        </div>
      ),
    },
    {
      id: "price",
      header: "Price",
      cell: (subscription) => (
        <span className="whitespace-nowrap">{cadence(subscription)}</span>
      ),
    },
    {
      id: "period",
      header: "Current period ends",
      cell: (subscription) => (
        <div className="whitespace-nowrap">
          <p>{formatDate(subscription.currentPeriodEnd)}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Next billing {formatDate(subscription.nextBillingAt)}
          </p>
        </div>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headClassName: "text-right",
      className: "text-right",
      cell: (subscription) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Subscription actions"
              onClick={(event) => event.stopPropagation()}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
            <DropdownMenuItem asChild>
              <Link href={`/subscriptions/${subscription.id}`}>
                <Eye />
                View details
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscriptions"
        description="Every customer on a recurring plan, with billing periods and lifecycle status."
        actions={
          <PermissionGate capability="subscriptions.manage">
            <Button onClick={() => setFormOpen(true)}>
              <Plus />
              New subscription
            </Button>
          </PermissionGate>
        }
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={list.search}
            onChange={list.setSearch}
            placeholder="Search subscriptions…"
          />
          <FilterSelect
            value={status}
            onChange={(value) => list.setFilter("status", value)}
            placeholder="All statuses"
            ariaLabel="Filter by subscription status"
            options={SUBSCRIPTION_STATUSES.map((item) => ({
              value: item,
              label: STATUS_LABELS[item] ?? item,
            }))}
            className="w-[160px]"
          />
          {list.hasFilters ? (
            <Button variant="ghost" size="sm" onClick={list.resetFilters}>
              <RotateCcw />
              Reset
            </Button>
          ) : null}
        </div>

        {query.isError ? (
          <div className="rounded-xl border bg-card">
            <ErrorState message={getErrorMessage(query.error)} onRetry={() => void query.refetch()} />
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              data={query.data?.items ?? []}
              getRowKey={(subscription) => subscription.id}
              loading={query.isPending}
              onRowClick={(subscription) =>
                router.push(`/subscriptions/${subscription.id}`)
              }
              emptyState={
                <div className="rounded-xl border bg-card">
                  <EmptyState
                    icon={<Repeat2 />}
                    title={
                      list.hasFilters
                        ? "No subscriptions match these filters"
                        : "No subscriptions yet"
                    }
                    description={
                      list.hasFilters
                        ? "Try another search term or status filter."
                        : "Put a customer on one of your plans to start billing them every cycle."
                    }
                    action={
                      list.hasFilters ? (
                        <Button variant="outline" size="sm" onClick={list.resetFilters}>
                          Clear filters
                        </Button>
                      ) : (
                        <PermissionGate capability="subscriptions.manage">
                          <Button size="sm" onClick={() => setFormOpen(true)}>
                            <Plus />
                            New subscription
                          </Button>
                        </PermissionGate>
                      )
                    }
                  />
                </div>
              }
            />
            {query.data ? <Pagination meta={query.data.meta} onPageChange={list.setPage} /> : null}
          </>
        )}
      </div>

      <SubscriptionFormSheet open={formOpen} onOpenChange={setFormOpen} />
    </div>
  );
}
