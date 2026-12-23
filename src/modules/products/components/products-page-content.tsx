"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  Eye,
  MoreHorizontal,
  Package,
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
import { formatDate } from "@/lib/format/dates";
import {
  useArchiveProduct,
  useProducts,
} from "@/modules/products/hooks/use-products";
import { ProductFormSheet } from "@/modules/products/components/product-form-sheet";
import type { Product } from "@/modules/products/types/products.types";

export function ProductsPageContent() {
  const router = useRouter();
  const list = useListParams();
  const status = list.filter("status");
  const params = {
    page: list.page,
    limit: list.limit,
    search: list.search || undefined,
    status: status || undefined,
  };
  const query = useProducts(params);
  const archiveMutation = useArchiveProduct();

  const { open: formOpen, onOpenChange: setFormOpen } = useCreateSheetParam();
  const [editing, setEditing] = useState<Product | null>(null);
  const [archiving, setArchiving] = useState<Product | null>(null);

  const columns: DataTableColumn<Product>[] = [
    {
      id: "name",
      header: "Product",
      cell: (product) => (
        <div className="min-w-[220px]">
          <Link
            href={`/dashboard/products/${product.id}`}
            onClick={(event) => event.stopPropagation()}
            className="font-medium text-zinc-900 hover:text-primary hover:underline"
          >
            {product.name}
          </Link>
          {product.description ? (
            <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-muted-foreground">
              {product.description}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (product) => (
        <StatusBadge status={product.isActive ? "ACTIVE" : "ARCHIVED"} />
      ),
    },
    {
      id: "plans",
      header: "Plans",
      cell: (product) =>
        product.plans ? (
          <span className="tabular-nums">{product.plans.length}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "updated",
      header: "Updated",
      cell: (product) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(product.updatedAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headClassName: "text-right",
      className: "text-right",
      cell: (product) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${product.name}`}
              onClick={(event) => event.stopPropagation()}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/products/${product.id}`}>
                <Eye />
                View details
              </Link>
            </DropdownMenuItem>
            <PermissionGate capability="products.manage">
              <DropdownMenuItem
                onSelect={() => {
                  setEditing(product);
                  setFormOpen(true);
                }}
              >
                <Pencil />
                Edit product
              </DropdownMenuItem>
            </PermissionGate>
            {product.isActive ? (
              <PermissionGate capability="products.manage">
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setArchiving(product)}
                >
                  <Archive />
                  Archive product
                </DropdownMenuItem>
              </PermissionGate>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="The software and services your customers subscribe to."
        actions={
          <PermissionGate capability="products.manage">
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus />
              New product
            </Button>
          </PermissionGate>
        }
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={list.search}
            onChange={list.setSearch}
            placeholder="Search products…"
          />
          <FilterSelect
            value={status}
            onChange={(value) => list.setFilter("status", value)}
            placeholder="All statuses"
            ariaLabel="Filter by product status"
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
            <ErrorState
              message={getErrorMessage(query.error)}
              onRetry={() => void query.refetch()}
            />
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              data={query.data?.items ?? []}
              getRowKey={(product) => product.id}
              loading={query.isPending}
              onRowClick={(product) => router.push(`/dashboard/products/${product.id}`)}
              emptyState={
                <div className="rounded-xl border bg-card">
                  <EmptyState
                    icon={<Package />}
                    title={list.hasFilters ? "No products match these filters" : "No products yet"}
                    description={
                      list.hasFilters
                        ? "Try a different search term or clear the filters."
                        : "Create your first product, then add plans to start selling subscriptions."
                    }
                    action={
                      list.hasFilters ? (
                        <Button variant="outline" size="sm" onClick={list.resetFilters}>
                          Clear filters
                        </Button>
                      ) : (
                        <PermissionGate capability="products.manage">
                          <Button
                            size="sm"
                            onClick={() => {
                              setEditing(null);
                              setFormOpen(true);
                            }}
                          >
                            <Plus />
                            New product
                          </Button>
                        </PermissionGate>
                      )
                    }
                  />
                </div>
              }
            />
            {query.data ? (
              <Pagination meta={query.data.meta} onPageChange={list.setPage} />
            ) : null}
          </>
        )}
      </div>

      <ProductFormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editing}
      />
      <ConfirmDialog
        open={Boolean(archiving)}
        onOpenChange={(open) => !open && setArchiving(null)}
        title="Archive this product?"
        description={
          archiving
            ? `${archiving.name} will no longer be available when creating new plans. Existing plans and subscriptions remain intact.`
            : ""
        }
        confirmLabel="Archive product"
        destructive
        loading={archiveMutation.isPending}
        onConfirm={() => {
          if (!archiving) return;
          archiveMutation.mutate(archiving.id, {
            onSuccess: () => setArchiving(null),
            onSettled: () => setArchiving(null),
          });
        }}
      />
    </div>
  );
}
