"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Eye, MoreHorizontal, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/shared/page-header";
import { FilterSelect } from "@/components/shared/filter-select";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { PermissionGate } from "@/components/shared/permission-gate";
import { useListParams } from "@/hooks/use-list-params";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDateTime } from "@/lib/format/dates";
import { formatMoney } from "@/lib/format/money";
import {
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  STATUS_LABELS,
} from "@/lib/constants";
import { usePayments } from "@/modules/payments/hooks/use-payments";
import { RecordPaymentDialog } from "@/modules/payments/components/record-payment-dialog";
import type { Payment } from "@/modules/payments/types/payments.types";

export function PaymentsPageContent() {
  const router = useRouter();
  const list = useListParams();
  const status = list.filter("status");
  const method = list.filter("method");
  const query = usePayments({
    page: list.page,
    limit: list.limit,
    status: status || undefined,
    method: method || undefined,
  });
  const [recordOpen, setRecordOpen] = useState(false);

  const columns: DataTableColumn<Payment>[] = [
    {
      id: "payment",
      header: "Payment",
      cell: (payment) => (
        <div className="min-w-[180px]">
          <p className="font-medium text-zinc-900 tabular-nums">
            {formatMoney(payment.amount, payment.currency)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {payment.method ? STATUS_LABELS[payment.method] ?? payment.method : "Payment"}
            {payment.gateway === "SSLCOMMERZ" ? " · SSLCommerz" : " · Manual"}
            {payment.reference ? ` · ${payment.reference}` : ""}
          </p>
        </div>
      ),
    },
    {
      id: "invoice",
      header: "Invoice",
      cell: (payment) => (
        <div className="min-w-[160px]">
          {payment.invoiceId ? (
            <Link
              href={`/invoices/${payment.invoiceId}`}
              onClick={(event) => event.stopPropagation()}
              className="font-medium text-zinc-900 hover:text-primary hover:underline"
            >
              {payment.invoice?.number ?? "View invoice"}
            </Link>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
          {payment.invoice?.customer?.name ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {payment.invoice.customer.name}
            </p>
          ) : payment.invoice?.customer?.email ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {payment.invoice.customer.email}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (payment) => <StatusBadge status={payment.status} />,
    },
    {
      id: "date",
      header: "Paid / created",
      cell: (payment) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDateTime(payment.paidAt ?? payment.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headClassName: "text-right",
      className: "text-right",
      cell: (payment) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Payment actions"
              onClick={(event) => event.stopPropagation()}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
            {payment.invoiceId ? (
              <DropdownMenuItem asChild>
                <Link href={`/invoices/${payment.invoiceId}`}>
                  <Eye />
                  View invoice
                </Link>
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Gateway payments and manually recorded transfers, cash and cheques."
        actions={
          <PermissionGate capability="payments.record">
            <Button onClick={() => setRecordOpen(true)}>
              <Plus />
              Record payment
            </Button>
          </PermissionGate>
        }
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect
            value={status}
            onChange={(value) => list.setFilter("status", value)}
            placeholder="All statuses"
            ariaLabel="Filter by payment status"
            options={PAYMENT_STATUSES.map((item) => ({
              value: item,
              label: STATUS_LABELS[item] ?? item,
            }))}
            className="w-[170px]"
          />
          <FilterSelect
            value={method}
            onChange={(value) => list.setFilter("method", value)}
            placeholder="All methods"
            ariaLabel="Filter by payment method"
            options={PAYMENT_METHODS.map((item) => ({
              value: item,
              label: STATUS_LABELS[item] ?? item,
            }))}
            className="w-[170px]"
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
              getRowKey={(payment) => payment.id}
              loading={query.isPending}
              onRowClick={(payment) => {
                if (payment.invoiceId) router.push(`/invoices/${payment.invoiceId}`);
              }}
              emptyState={
                <div className="rounded-xl border bg-card">
                  <EmptyState
                    icon={<CreditCard />}
                    title={list.hasFilters ? "No payments match these filters" : "No payments yet"}
                    description={
                      list.hasFilters
                        ? "Try a different status or payment method."
                        : "Payments appear here as customers pay through the gateway or as your team records manual payments."
                    }
                    action={
                      list.hasFilters ? (
                        <Button variant="outline" size="sm" onClick={list.resetFilters}>
                          Clear filters
                        </Button>
                      ) : (
                        <PermissionGate capability="payments.record">
                          <Button size="sm" onClick={() => setRecordOpen(true)}>
                            <Plus />
                            Record payment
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

      <RecordPaymentDialog open={recordOpen} onOpenChange={setRecordOpen} />
    </div>
  );
}
