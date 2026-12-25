"use client";

import Link from "next/link";
import { FileText, Pencil, Plus, Repeat } from "lucide-react";

import { columnHelper, DataTable, TableLink } from "@/components/shared/data-table";
import { DateText } from "@/components/shared/date-text";
import { DescriptionList, DetailRow } from "@/components/shared/description-list";
import { ErrorState } from "@/components/shared/error-state";
import { Money } from "@/components/shared/money";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/page-skeleton";
import { RoleGate } from "@/components/shared/role-gate";
import { StatusBadge } from "@/components/shared/status-badge";
import { useListParams } from "@/components/shared/use-list-params";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getApiError } from "@/lib/errors";
import { formatIntervalShort } from "@/lib/format";

import { CUSTOMER_WRITE_ROLES, useCustomer, useCustomerInvoices, useCustomerSubscriptions } from "../hooks";
import type { CustomerInvoice, CustomerSubscription } from "../types";
import { EditCustomerDialog } from "./customer-form-dialog";

const subCol = columnHelper<CustomerSubscription>();
const subscriptionColumns = subCol.columns([
  subCol.display({
    id: "plan",
    header: "Plan",
    cell: ({ row }) => <TableLink href={`/subscriptions/${row.original.id}`}>{row.original.plan.name}</TableLink>,
  }),
  subCol.display({
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <div className="flex flex-col gap-1">
        <StatusBadge status={row.original.status} />
        {row.original.cancelAtPeriodEnd && <span className="text-xs text-muted-foreground">Cancels at period end</span>}
      </div>
    ),
  }),
  subCol.display({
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
  subCol.display({
    id: "next",
    header: "Next billing",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => <DateText value={row.original.nextBillingAt} />,
  }),
]);

const invCol = columnHelper<CustomerInvoice>();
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
    id: "due",
    header: "Due",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => <DateText value={row.original.dueDate} />,
  }),
]);

export function CustomerDetail({ id }: { id: string }) {
  const q = useCustomer(id);

  if (q.isLoading) return <DetailSkeleton />;
  if (q.error || !q.data) {
    const notFound = getApiError(q.error).status === 404;
    return (
      <div className="grid gap-4">
        <PageHeader title="Customer" breadcrumb={[{ label: "Customers", href: "/customers" }, { label: "Customer" }]} />
        <Card>
          <ErrorState
            title={notFound ? "Customer not found" : "Could not load this customer"}
            description={notFound ? "It may have been deleted, or it belongs to another business." : undefined}
            error={q.error}
            onRetry={notFound ? undefined : () => q.refetch()}
          />
        </Card>
      </div>
    );
  }

  const c = q.data;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={c.name}
        description={c.company ?? c.email}
        breadcrumb={[{ label: "Customers", href: "/customers" }, { label: c.name }]}
        actions={
          <RoleGate allow={CUSTOMER_WRITE_ROLES}>
            <EditCustomerDialog
              customer={c}
              trigger={
                <Button variant="outline">
                  <Pencil />
                  Edit
                </Button>
              }
            />
            <Button asChild>
              <Link href={`/subscriptions/new?customerId=${c.id}`}>
                <Plus />
                New subscription
              </Link>
            </Button>
          </RoleGate>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent>
          <DescriptionList columns={3}>
            <DetailRow label="Email">
              <span className="break-all">{c.email}</span>
            </DetailRow>
            <DetailRow label="Phone">{c.phone}</DetailRow>
            <DetailRow label="Company">{c.company}</DetailRow>
            <DetailRow label="VAT / BIN number">{c.vatNumber}</DetailRow>
            <DetailRow label="Billing address" className="sm:col-span-2">
              {c.billingAddress && <span className="whitespace-pre-line">{c.billingAddress}</span>}
            </DetailRow>
            <DetailRow label="Added">
              <DateText value={c.createdAt} />
            </DetailRow>
            <DetailRow label="Subscriptions">
              <span className="tabular">{c._count?.subscriptions ?? 0}</span>
            </DetailRow>
            <DetailRow label="Invoices">
              <span className="tabular">{c._count?.invoices ?? 0}</span>
            </DetailRow>
          </DescriptionList>
        </CardContent>
      </Card>

      <CustomerSubscriptions customerId={c.id} />
      <CustomerInvoices customerId={c.id} />
    </div>
  );
}

function CustomerSubscriptions({ customerId }: { customerId: string }) {
  const q = useCustomerSubscriptions(customerId);
  return (
    <section className="grid gap-3">
      <h2 className="text-base font-semibold">Subscriptions</h2>
      <DataTable
        columns={subscriptionColumns}
        data={q.data}
        isLoading={q.isLoading}
        error={q.error}
        onRetry={() => q.refetch()}
        rowHref={(s) => `/subscriptions/${s.id}`}
        skeletonRows={2}
        empty={{
          icon: Repeat,
          title: "No subscriptions",
          description: "Subscribe this customer to a plan to start billing them.",
          action: (
            <RoleGate allow={CUSTOMER_WRITE_ROLES}>
              <Button asChild size="sm" variant="outline">
                <Link href={`/subscriptions/new?customerId=${customerId}`}>
                  <Plus />
                  New subscription
                </Link>
              </Button>
            </RoleGate>
          ),
        }}
      />
    </section>
  );
}

function CustomerInvoices({ customerId }: { customerId: string }) {
  const params = useListParams();
  const q = useCustomerInvoices(customerId, { page: params.page, limit: params.limit });
  return (
    <section className="grid gap-3">
      <h2 className="text-base font-semibold">Invoices</h2>
      <DataTable
        columns={invoiceColumns}
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        rowHref={(i) => `/invoices/${i.id}`}
        itemLabel="invoices"
        skeletonRows={3}
        empty={{
          icon: FileText,
          title: "No invoices yet",
          description: "Invoices appear when this customer's subscriptions bill.",
        }}
      />
    </section>
  );
}
