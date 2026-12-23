"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  Eye,
  Layers,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { FilterSelect } from "@/components/shared/filter-select";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PermissionGate } from "@/components/shared/permission-gate";
import { useListParams } from "@/hooks/use-list-params";
import { useCreateSheetParam } from "@/hooks/use-create-sheet-param";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatMoney } from "@/lib/format/money";
import { STATUS_LABELS } from "@/lib/constants";
import { useArchivePlan, usePlans } from "@/modules/plans/hooks/use-plans";
import { PlanFormSheet } from "@/modules/plans/components/plan-form-sheet";
import type { Plan } from "@/modules/plans/types/plans.types";

function billingSummary(plan: Plan): string {
  const interval = STATUS_LABELS[plan.interval]?.toLowerCase() ?? plan.interval.toLowerCase();
  const unit = plan.intervalCount === 1 ? interval : `${interval}s`;
  return `${formatMoney(plan.amount, plan.currency)} every ${plan.intervalCount > 1 ? `${plan.intervalCount} ` : ""}${unit}`;
}

export function PlansPageContent() {
  const router = useRouter();
  const list = useListParams();
  const status = list.filter("status");
  const query = usePlans({
    page: list.page,
    limit: list.limit,
    search: list.search || undefined,
    status: status || undefined,
  });
  const archiveMutation = useArchivePlan();

  const { open: formOpen, onOpenChange: setFormOpen } = useCreateSheetParam();
  const [editing, setEditing] = useState<Plan | null>(null);
  const [archiving, setArchiving] = useState<Plan | null>(null);

  const columns: DataTableColumn<Plan>[] = [
    {
      id: "name",
      header: "Plan",
      cell: (plan) => (
        <div className="min-w-[220px]">
          <Link
            href={`/plans/${plan.id}`}
            onClick={(event) => event.stopPropagation()}
            className="font-medium text-zinc-900 hover:text-primary hover:underline"
          >
            {plan.name}
          </Link>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {plan.product?.name ?? "Product plan"}
          </p>
        </div>
      ),
    },
    {
      id: "price",
      header: "Price",
      cell: (plan) => <span className="whitespace-nowrap">{billingSummary(plan)}</span>,
    },
    {
      id: "trial",
      header: "Trial",
      cell: (plan) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {plan.trialDays > 0 ? `${plan.trialDays} days` : "None"}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (plan) => <StatusBadge status={plan.isActive ? "ACTIVE" : "ARCHIVED"} />,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headClassName: "text-right",
      className: "text-right",
      cell: (plan) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${plan.name}`}
              onClick={(event) => event.stopPropagation()}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
            <DropdownMenuItem asChild>
              <Link href={`/plans/${plan.id}`}>
                <Eye />
                View details
              </Link>
            </DropdownMenuItem>
            <PermissionGate capability="plans.manage">
              <DropdownMenuItem
                onSelect={() => {
                  setEditing(plan);
                  setFormOpen(true);
                }}
              >
                <Pencil />
                Edit plan
              </DropdownMenuItem>
              {plan.isActive ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onSelect={() => setArchiving(plan)}>
                    <Archive />
                    Archive plan
                  </DropdownMenuItem>
                </>
              ) : null}
            </PermissionGate>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plans"
        description="Pricing, billing intervals and trials for your products."
        actions={
          <PermissionGate capability="plans.manage">
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus />
              New plan
            </Button>
          </PermissionGate>
        }
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={list.search} onChange={list.setSearch} placeholder="Search plans…" />
          <FilterSelect
            value={status}
            onChange={(value) => list.setFilter("status", value)}
            placeholder="All statuses"
            ariaLabel="Filter by plan status"
            options={[
              { value: "ACTIVE", label: "Active" },
              { value: "INACTIVE", label: "Inactive" },
            ]}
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
              getRowKey={(plan) => plan.id}
              loading={query.isPending}
              onRowClick={(plan) => router.push(`/plans/${plan.id}`)}
              emptyState={
                <div className="rounded-xl border bg-card">
                  <EmptyState
                    icon={<Layers />}
                    title={list.hasFilters ? "No plans match these filters" : "No plans yet"}
                    description={
                      list.hasFilters
                        ? "Try a different search term or clear the filters."
                        : "Create a plan to define pricing and billing frequency for a product."
                    }
                    action={
                      list.hasFilters ? (
                        <Button variant="outline" size="sm" onClick={list.resetFilters}>
                          Clear filters
                        </Button>
                      ) : (
                        <PermissionGate capability="plans.manage">
                          <Button
                            size="sm"
                            onClick={() => {
                              setEditing(null);
                              setFormOpen(true);
                            }}
                          >
                            <Plus />
                            New plan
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

      <PlanFormSheet open={formOpen} onOpenChange={setFormOpen} plan={editing} />
      <ConfirmDialog
        open={Boolean(archiving)}
        onOpenChange={(open) => !open && setArchiving(null)}
        title="Archive this plan?"
        description={
          archiving
            ? `${archiving.name} will no longer be offered for new subscriptions. Existing subscriptions continue on their current terms.`
            : ""
        }
        confirmLabel="Archive plan"
        destructive
        loading={archiveMutation.isPending}
        onConfirm={() => {
          if (!archiving) return;
          archiveMutation.mutate(archiving.id, {
            onSettled: () => setArchiving(null),
          });
        }}
      />
    </div>
  );
}
