"use client";

import { Plus } from "lucide-react";

import { ClearFiltersButton } from "@/components/shared/clear-filters";
import { columnHelper, DataTable, TableLink } from "@/components/shared/data-table";
import { DateText } from "@/components/shared/date-text";
import { FilterBar } from "@/components/shared/filter-bar";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGate } from "@/components/shared/role-gate";
import { StatusBadge } from "@/components/shared/status-badge";
import { useListParams, useSetListParams } from "@/components/shared/use-list-params";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProductOptions } from "@/features/products/hooks";
import { humanizeEnum } from "@/lib/format";
import { BILLING_INTERVALS, MERCHANT_ROLES } from "@/types/api";

import { usePlans } from "../hooks";
import { PLAN_STATUS_FILTERS, type Plan } from "../types";
import { CreatePlanDialog } from "./plan-dialogs";
import { PlanPrice } from "./plan-price";

const ALL = "__all__";
const EXTRA_KEYS = ["productId", "interval"] as const;
const STATUS_OPTIONS = PLAN_STATUS_FILTERS.map((v) => ({ value: v, label: humanizeEnum(v) }));

const col = columnHelper<Plan>();
const columns = col.columns([
  col.display({
    id: "name",
    header: "Plan",
    cell: ({ row }) => <TableLink href={`/plans/${row.original.id}`}>{row.original.name}</TableLink>,
  }),
  col.display({
    id: "product",
    header: "Product",
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) =>
      row.original.product ? (
        <TableLink href={`/products/${row.original.productId}`} className="font-normal">
          {row.original.product.name}
        </TableLink>
      ) : (
        "–"
      ),
  }),
  col.display({ id: "price", header: "Price", cell: ({ row }) => <PlanPrice plan={row.original} /> }),
  col.display({
    id: "trial",
    header: "Trial",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => (row.original.trialDays > 0 ? `${row.original.trialDays} days` : "None"),
  }),
  col.display({
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.isActive ? "ACTIVE" : "ARCHIVED"} />,
  }),
  col.display({
    id: "created",
    header: "Created",
    meta: { className: "hidden lg:table-cell" },
    cell: ({ row }) => <DateText value={row.original.createdAt} />,
  }),
]);

export function PlanList() {
  const params = useListParams(EXTRA_KEYS);
  const q = usePlans(params);
  const filtered = !!(params.search || params.status || params.productId || params.interval);

  const newButton = (
    <RoleGate allow={MERCHANT_ROLES}>
      <CreatePlanDialog
        trigger={
          <Button>
            <Plus />
            New plan
          </Button>
        }
      />
    </RoleGate>
  );

  return (
    <div className="grid gap-4">
      <PageHeader title="Plans" description="Prices and billing intervals for your products." actions={newButton} />
      <FilterBar searchPlaceholder="Search plans" statusOptions={STATUS_OPTIONS} extraKeys={EXTRA_KEYS}>
        <ProductFilter value={params.productId} />
        <IntervalFilter value={params.interval} />
      </FilterBar>
      <DataTable
        columns={columns}
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        rowHref={(p) => `/plans/${p.id}`}
        itemLabel="plans"
        empty={
          filtered
            ? {
                title: "No plans match these filters",
                description: "Try a different search or clear the filters.",
                action: <ClearFiltersButton />,
              }
            : {
                title: "No plans yet",
                description: "Create a plan to set a price and billing interval for a product.",
                action: newButton,
              }
        }
      />
    </div>
  );
}

function ProductFilter({ value }: { value?: string }) {
  const setParams = useSetListParams();
  const products = useProductOptions();
  const items = products.data?.data ?? [];
  return (
    <Select value={value ?? ALL} onValueChange={(v) => setParams({ productId: v === ALL ? null : v })}>
      <SelectTrigger className="w-full sm:w-52" aria-label="Product">
        <SelectValue placeholder="Product" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All products</SelectItem>
        {items.map((p) => (
          <SelectItem key={p.id} value={p.id}>
            {p.name}
            {!p.isActive && " (archived)"}
          </SelectItem>
        ))}
        {/* Keep a selected product visible even if it is not in the first 100. */}
        {value && !items.some((p) => p.id === value) && <SelectItem value={value}>Selected product</SelectItem>}
      </SelectContent>
    </Select>
  );
}

function IntervalFilter({ value }: { value?: string }) {
  const setParams = useSetListParams();
  return (
    <Select value={value ?? ALL} onValueChange={(v) => setParams({ interval: v === ALL ? null : v })}>
      <SelectTrigger className="w-full sm:w-40" aria-label="Interval">
        <SelectValue placeholder="Interval" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All intervals</SelectItem>
        {BILLING_INTERVALS.map((i) => (
          <SelectItem key={i} value={i}>
            {humanizeEnum(i)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
