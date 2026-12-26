"use client";

import { Receipt } from "lucide-react";

import { columnHelper, DataTable, DateText, Money, StatusBadge } from "@/components/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useInvoicePayments } from "@/features/payments/hooks";
import type { Payment } from "@/features/payments/types";
import { humanizeEnum } from "@/lib/format";

const col = columnHelper<Payment>();

const columns = col.columns([
  col.display({
    id: "date",
    header: "Date",
    cell: ({ row }) => <DateText value={row.original.paidAt ?? row.original.createdAt} withTime />,
  }),
  col.display({
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <div className="grid gap-0.5">
        <StatusBadge status={row.original.status} />
        {row.original.failureReason && (
          <span className="text-xs text-muted-foreground">{humanizeEnum(row.original.failureReason)}</span>
        )}
      </div>
    ),
  }),
  col.display({
    id: "method",
    header: "Method",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {row.original.method ? humanizeEnum(row.original.method) : humanizeEnum(row.original.gateway)}
      </span>
    ),
  }),
  col.display({
    id: "reference",
    header: "Reference",
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) => (
      <span className="block max-w-48 truncate text-muted-foreground">
        {row.original.reference ?? row.original.gatewayTxnId ?? "–"}
      </span>
    ),
  }),
  col.display({
    id: "amount",
    header: "Amount",
    meta: { className: "text-right" },
    cell: ({ row }) => <Money amount={row.original.amount} currency={row.original.currency} />,
  }),
]);

/** Payments recorded against one invoice (GET /payments?invoiceId=). */
export function InvoicePayments({ invoiceId }: { invoiceId: string }) {
  const q = useInvoicePayments(invoiceId);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payments</CardTitle>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={q.data?.data}
          isLoading={q.isLoading}
          isFetching={q.isFetching}
          error={q.error}
          onRetry={() => q.refetch()}
          getRowId={(p) => p.id}
          skeletonRows={2}
          pageSizeSelect={false}
          itemLabel="payments"
          empty={{ icon: Receipt, title: "No payments yet", description: "Payments on this invoice will show here." }}
        />
      </CardContent>
    </Card>
  );
}
