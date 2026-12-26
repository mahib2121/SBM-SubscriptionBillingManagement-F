"use client";

import { useRouter } from "next/navigation";
import { Plus, Users } from "lucide-react";

import { ClearFiltersButton } from "@/components/shared/clear-filters";
import { columnHelper, DataTable, TableLink } from "@/components/shared/data-table";
import { DateText } from "@/components/shared/date-text";
import { FilterBar } from "@/components/shared/filter-bar";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGate } from "@/components/shared/role-gate";
import { useListParams } from "@/components/shared/use-list-params";
import { Button } from "@/components/ui/button";

import { CUSTOMER_WRITE_ROLES, useCustomers } from "../hooks";
import type { Customer } from "../types";
import { CreateCustomerDialog } from "./customer-form-dialog";

const col = columnHelper<Customer>();
const columns = col.columns([
  col.display({
    id: "name",
    header: "Customer",
    meta: { skeletonLines: 2 },
    cell: ({ row }) => (
      <div className="grid min-w-40 gap-0.5">
        <TableLink href={`/customers/${row.original.id}`}>{row.original.name}</TableLink>
        {row.original.company && <span className="text-xs text-muted-foreground">{row.original.company}</span>}
      </div>
    ),
  }),
  col.accessor("email", { header: "Email", cell: ({ getValue }) => <span className="break-all">{getValue()}</span> }),
  col.display({
    id: "phone",
    header: "Phone",
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) => row.original.phone ?? <span className="text-muted-foreground">–</span>,
  }),
  col.display({
    id: "subscriptions",
    header: "Subscriptions",
    meta: { className: "text-right" },
    cell: ({ row }) => <span className="tabular">{row.original._count?.subscriptions ?? 0}</span>,
  }),
  col.display({
    id: "created",
    header: "Added",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => <DateText value={row.original.createdAt} />,
  }),
]);

export function CustomerList() {
  const router = useRouter();
  const params = useListParams();
  const filters = { page: params.page, limit: params.limit, search: params.search };
  const q = useCustomers(filters);

  const createButton = (
    <RoleGate allow={CUSTOMER_WRITE_ROLES}>
      <CreateCustomerDialog
        trigger={
          <Button>
            <Plus />
            New customer
          </Button>
        }
        onCreated={(c) => router.push(`/customers/${c.id}`)}
      />
    </RoleGate>
  );

  return (
    <div className="grid gap-4">
      <PageHeader title="Customers" description="The people and companies you bill." actions={createButton} />
      <FilterBar searchPlaceholder="Search name, email or company" />
      <DataTable
        columns={columns}
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        rowHref={(c) => `/customers/${c.id}`}
        itemLabel="customers"
        empty={
          params.search
            ? { title: "No matching customers", description: "Try a different name, email or company.", action: <ClearFiltersButton /> }
            : {
                icon: Users,
                title: "No customers yet",
                description: "Add a customer, then subscribe them to a plan.",
                action: createButton,
              }
        }
      />
    </div>
  );
}
