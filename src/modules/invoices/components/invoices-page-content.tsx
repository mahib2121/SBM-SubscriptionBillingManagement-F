"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, FileText, MoreHorizontal, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { FilterSelect } from "@/components/shared/filter-select";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useListParams } from "@/hooks/use-list-params";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDate } from "@/lib/format/dates";
import { formatMoney, remainingAmount } from "@/lib/format/money";
import { INVOICE_STATUSES, STATUS_LABELS } from "@/lib/constants";
import { useInvoices } from "@/modules/invoices/hooks/use-invoices";
import type { Invoice } from "@/modules/invoices/types/invoices.types";

export function InvoicesPageContent() {
  const router = useRouter();
  const list = useListParams();
  const status = list.filter("status");
  const customerId = list.filter("customerId");
  const query = useInvoices({
    page: list.page,
    limit: list.limit,
    search: list.search || undefined,
    status: status || undefined,
    customerId: customerId || undefined,
  });

  const columns: DataTableColumn<Invoice>[] = [
    {
      id: "invoice",
      header: "Invoice",
      cell: (invoice) => (
        <div className="min-w-[180px]">
          <Link
            href={`/invoices/${invoice.id}`}
            onClick={(event) => event.stopPropagation()}
            className="font-medium text-zinc-900 hover:text-primary hover:underline"
          >
            {invoice.number}
          </Link>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {invoice.customer?.name ?? invoice.billToName ?? "Customer"}
            {invoice.customer?.email ? ` · ${invoice.customer.email}` : ""}
          </p>
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (invoice) => <StatusBadge status={invoice.status} />,
    },
    {
      id: "total",
      header: "Total",
      cell: (invoice) => (
        <span className="whitespace-nowrap font-medium tabular-nums">
          {formatMoney(invoice.total, invoice.currency)}
        </span>
      ),
    },
    {
      id: "balance",
      header: "Balance",
      cell: (invoice) => {
        const balance = remainingAmount(invoice.total, invoice.amountPaid);
        return (
          <span className="whitespace-nowrap tabular-nums text-muted-foreground">
            {invoice.status === "VOID" ? "—" : formatMoney(balance, invoice.currency)}
          </span>
        );
      },
    },
    {
      id: "due",
      header: "Due date",
      cell: (invoice) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(invoice.dueDate)}
        </span>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headClassName: "text-right",
      className: "text-right",
      cell: (invoice) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for invoice ${invoice.number}`}
              onClick={(event) => event.stopPropagation()}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
            <DropdownMenuItem asChild>
              <Link href={`/invoices/${invoice.id}`}>
                <Eye />
                View invoice
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Every bill issued to your customers, with VAT, payment status and outstanding balances."
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={list.search}
            onChange={list.setSearch}
            placeholder="Search by number or customer…"
          />
          <FilterSelect
            value={status}
            onChange={(value) => list.setFilter("status", value)}
            placeholder="All statuses"
            ariaLabel="Filter by invoice status"
            options={INVOICE_STATUSES.map((item) => ({
              value: item,
              label: STATUS_LABELS[item] ?? item,
            }))}
            className="w-[170px]"
          />
          {customerId ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => list.setFilter("customerId", "")}
            >
              Filtered to one customer
              <X />
              <span className="sr-only">Clear customer filter</span>
            </Button>
          ) : null}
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
              getRowKey={(invoice) => invoice.id}
              loading={query.isPending}
              onRowClick={(invoice) => router.push(`/invoices/${invoice.id}`)}
              emptyState={
                <div className="rounded-xl border bg-card">
                  <EmptyState
                    icon={<FileText />}
                    title={list.hasFilters ? "No invoices match these filters" : "No invoices yet"}
                    description={
                      list.hasFilters
                        ? "Try a different search term or clear the active filters."
                        : "Invoices are generated automatically when a subscription starts billing or renews."
                    }
                    action={
                      list.hasFilters ? (
                        <Button variant="outline" size="sm" onClick={list.resetFilters}>
                          Clear filters
                        </Button>
                      ) : undefined
                    }
                  />
                </div>
              }
            />
            {query.data ? <Pagination meta={query.data.meta} onPageChange={list.setPage} /> : null}
          </>
        )}
      </div>
    </div>
  );
}
