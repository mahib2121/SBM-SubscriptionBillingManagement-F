"use client";

import Link from "next/link";
import { FileText } from "lucide-react";

import {
  ClearFiltersButton,
  columnHelper,
  DataTable,
  DateText,
  FilterBar,
  Money,
  PageHeader,
  StatusBadge,
  TableLink,
  useListParams,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { INVOICE_STATUSES } from "@/types/api";

import { useInvoices } from "../hooks";
import type { Invoice } from "../types";

const col = columnHelper<Invoice>();

const columns = col.columns([
  col.display({
    id: "number",
    header: "Number",
    cell: ({ row }) => (
      <TableLink href={`/invoices/${row.original.id}`} className="whitespace-nowrap">
        {row.original.number}
      </TableLink>
    ),
  }),
  col.display({
    id: "customer",
    header: "Customer",
    meta: { skeletonLines: 2 },
    cell: ({ row }) => (
      <div className="grid min-w-0 max-w-56">
        <span className="truncate">{row.original.billToName}</span>
        <span className="truncate text-xs text-muted-foreground">{row.original.billToEmail}</span>
      </div>
    ),
  }),
  col.display({
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  }),
  col.display({
    id: "issued",
    header: "Issued",
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) => <DateText value={row.original.issuedAt} />,
  }),
  col.display({
    id: "due",
    header: "Due",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => <DateText value={row.original.dueDate} />,
  }),
  col.display({
    id: "total",
    header: "Total",
    meta: { className: "hidden lg:table-cell text-right" },
    cell: ({ row }) => <Money amount={row.original.total} currency={row.original.currency} />,
  }),
  col.display({
    id: "amountDue",
    header: "Amount due",
    meta: { className: "text-right" },
    cell: ({ row }) => <Money amount={row.original.amountDue} currency={row.original.currency} />,
  }),
]);

const EXTRA_KEYS = ["customerId", "subscriptionId"] as const;

export function InvoiceList() {
  const params = useListParams(EXTRA_KEYS);
  const q = useInvoices(params);
  const filtered = !!(params.search || params.status || params.from || params.to || params.customerId || params.subscriptionId);

  return (
    <div className="grid gap-4">
      <PageHeader title="Invoices" description="Bills issued to your customers for each subscription period." />
      <FilterBar
        searchPlaceholder="Search number, customer or email"
        statusOptions={INVOICE_STATUSES}
        dateRange
        extraKeys={EXTRA_KEYS}
      />
      <DataTable
        columns={columns}
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        rowHref={(i) => `/invoices/${i.id}`}
        getRowId={(i) => i.id}
        itemLabel="invoices"
        empty={
          filtered
            ? {
                icon: FileText,
                title: "No matching invoices",
                description: "Try a different search, status or date range.",
                action: <ClearFiltersButton />,
              }
            : {
                icon: FileText,
                title: "No invoices yet",
                description: "Invoices appear here when subscriptions bill.",
                action: (
                  <Button asChild size="sm" variant="outline">
                    <Link href="/subscriptions">Go to subscriptions</Link>
                  </Button>
                ),
              }
        }
      />
    </div>
  );
}
