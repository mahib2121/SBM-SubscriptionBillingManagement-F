"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, MoreHorizontal, Pencil, Plus, RotateCcw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { PermissionGate } from "@/components/shared/permission-gate";
import { useListParams } from "@/hooks/use-list-params";
import { useCreateSheetParam } from "@/hooks/use-create-sheet-param";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDate } from "@/lib/format/dates";
import { useCustomers } from "@/modules/customers/hooks/use-customers";
import { CustomerFormSheet } from "@/modules/customers/components/customer-form-sheet";
import type { Customer } from "@/modules/customers/types/customers.types";

export function CustomersPageContent() {
  const router = useRouter();
  const list = useListParams();
  const query = useCustomers({
    page: list.page,
    limit: list.limit,
    search: list.search || undefined,
  });
  const { open: formOpen, onOpenChange: setFormOpen } = useCreateSheetParam();
  const [editing, setEditing] = useState<Customer | null>(null);

  const columns: DataTableColumn<Customer>[] = [
    {
      id: "customer",
      header: "Customer",
      cell: (customer) => (
        <div className="min-w-[200px]">
          <Link
            href={`/customers/${customer.id}`}
            onClick={(event) => event.stopPropagation()}
            className="font-medium text-zinc-900 hover:text-primary hover:underline"
          >
            {customer.name}
          </Link>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {customer.company || customer.email}
          </p>
        </div>
      ),
    },
    {
      id: "email",
      header: "Billing email",
      cell: (customer) => <span className="text-muted-foreground">{customer.email}</span>,
    },
    {
      id: "phone",
      header: "Phone",
      cell: (customer) => customer.phone || <span className="text-muted-foreground">—</span>,
    },
    {
      id: "created",
      header: "Added",
      cell: (customer) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(customer.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headClassName: "text-right",
      className: "text-right",
      cell: (customer) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${customer.name}`}
              onClick={(event) => event.stopPropagation()}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
            <DropdownMenuItem asChild>
              <Link href={`/customers/${customer.id}`}>
                <Eye />
                View details
              </Link>
            </DropdownMenuItem>
            <PermissionGate capability="customers.manage">
              <DropdownMenuItem
                onSelect={() => {
                  setEditing(customer);
                  setFormOpen(true);
                }}
              >
                <Pencil />
                Edit customer
              </DropdownMenuItem>
            </PermissionGate>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="The people and companies you bill on a recurring basis."
        actions={
          <PermissionGate capability="customers.manage">
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus />
              New customer
            </Button>
          </PermissionGate>
        }
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={list.search}
            onChange={list.setSearch}
            placeholder="Search by name or email…"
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
              getRowKey={(customer) => customer.id}
              loading={query.isPending}
              onRowClick={(customer) => router.push(`/customers/${customer.id}`)}
              emptyState={
                <div className="rounded-xl border bg-card">
                  <EmptyState
                    icon={<Users />}
                    title={list.hasFilters ? "No customers match your search" : "No customers yet"}
                    description={
                      list.hasFilters
                        ? "Try a different name or email address."
                        : "Add your first customer to start creating subscriptions and invoices."
                    }
                    action={
                      list.hasFilters ? (
                        <Button variant="outline" size="sm" onClick={list.resetFilters}>
                          Clear search
                        </Button>
                      ) : (
                        <PermissionGate capability="customers.manage">
                          <Button
                            size="sm"
                            onClick={() => {
                              setEditing(null);
                              setFormOpen(true);
                            }}
                          >
                            <Plus />
                            New customer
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

      <CustomerFormSheet open={formOpen} onOpenChange={setFormOpen} customer={editing} />
    </div>
  );
}
