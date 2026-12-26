"use client";

import { Plus } from "lucide-react";

import { ClearFiltersButton } from "@/components/shared/clear-filters";
import { columnHelper, DataTable, TableLink } from "@/components/shared/data-table";
import { DateText } from "@/components/shared/date-text";
import { FilterBar } from "@/components/shared/filter-bar";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGate } from "@/components/shared/role-gate";
import { StatusBadge } from "@/components/shared/status-badge";
import { useListParams } from "@/components/shared/use-list-params";
import { Button } from "@/components/ui/button";
import { humanizeEnum } from "@/lib/format";
import { MERCHANT_ROLES } from "@/types/api";

import { useProducts } from "../hooks";
import { PRODUCT_STATUS_FILTERS, type ProductListItem } from "../types";
import { CreateProductDialog } from "./product-dialogs";

const STATUS_OPTIONS = PRODUCT_STATUS_FILTERS.map((v) => ({ value: v, label: humanizeEnum(v) }));

const col = columnHelper<ProductListItem>();
const columns = col.columns([
  col.display({
    id: "name",
    header: "Product",
    meta: { skeletonLines: 2 },
    cell: ({ row }) => (
      <div className="grid max-w-md min-w-0 gap-0.5">
        <TableLink href={`/products/${row.original.id}`} className="truncate">
          {row.original.name}
        </TableLink>
        {row.original.description && (
          <span className="truncate text-xs text-muted-foreground">{row.original.description}</span>
        )}
      </div>
    ),
  }),
  col.display({
    id: "plans",
    header: "Plans",
    meta: { className: "text-right" },
    cell: ({ row }) => <span className="tabular">{row.original._count?.plans ?? "–"}</span>,
  }),
  col.display({
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.isActive ? "ACTIVE" : "ARCHIVED"} />,
  }),
  col.display({
    id: "created",
    header: "Created",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => <DateText value={row.original.createdAt} />,
  }),
]);

export function ProductList() {
  const params = useListParams();
  const q = useProducts(params);
  const filtered = !!(params.search || params.status);

  const newButton = (
    <RoleGate allow={MERCHANT_ROLES}>
      <CreateProductDialog
        trigger={
          <Button>
            <Plus />
            New product
          </Button>
        }
      />
    </RoleGate>
  );

  return (
    <div className="grid gap-4">
      <PageHeader title="Products" description="What you sell. Prices live on each product's plans." actions={newButton} />
      <FilterBar searchPlaceholder="Search products" statusOptions={STATUS_OPTIONS} />
      <DataTable
        columns={columns}
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        rowHref={(p) => `/products/${p.id}`}
        itemLabel="products"
        empty={
          filtered
            ? {
                title: "No products match these filters",
                description: "Try a different search or clear the filters.",
                action: <ClearFiltersButton />,
              }
            : { title: "No products yet", description: "Create your first product, then add plans with prices.", action: newButton }
        }
      />
    </div>
  );
}
