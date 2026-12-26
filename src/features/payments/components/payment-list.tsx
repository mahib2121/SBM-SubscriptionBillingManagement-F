"use client";

import Link from "next/link";
import { Receipt, X } from "lucide-react";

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
  useSetListParams,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { humanizeEnum } from "@/lib/format";
import { PAYMENT_STATUSES } from "@/types/api";

import { usePayments } from "../hooks";
import type { Payment } from "../types";

const ALL = "__all__";

/** Stripe is the only online gateway in the UI (CLAUDE.md); manual covers bank transfer, cash, cheque. */
const GATEWAY_OPTIONS = [
  { value: "STRIPE", label: "Stripe" },
  { value: "MANUAL", label: "Manual" },
] as const;

const METHOD_OPTIONS = [
  { value: "CARD", label: "Card" },
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "CASH", label: "Cash" },
  { value: "CHEQUE", label: "Cheque" },
] as const;

const EXTRA_KEYS = ["gateway", "method", "invoiceId"] as const;

function gatewayLabel(p: Payment): string {
  if (p.gateway === "STRIPE") return "Stripe";
  if (p.gateway === "MANUAL") return "Manual";
  return humanizeEnum(p.gateway);
}

const col = columnHelper<Payment>();

const columns = col.columns([
  col.display({
    id: "date",
    header: "Date",
    cell: ({ row }) => <DateText value={row.original.paidAt ?? row.original.createdAt} withTime />,
  }),
  col.display({
    id: "invoice",
    header: "Invoice",
    cell: ({ row }) => (
      <TableLink href={`/invoices/${row.original.invoiceId}`} className="whitespace-nowrap">
        {row.original.invoice?.number ?? "View invoice"}
      </TableLink>
    ),
  }),
  col.display({
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <div className="grid justify-items-start gap-0.5">
        <StatusBadge status={row.original.status} />
        {row.original.failureReason && (
          <span className="text-xs text-muted-foreground">{humanizeEnum(row.original.failureReason)}</span>
        )}
      </div>
    ),
  }),
  col.display({
    id: "method",
    header: "Gateway / method",
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) => (
      <div className="grid">
        <span className="whitespace-nowrap">{gatewayLabel(row.original)}</span>
        {row.original.method && (
          <span className="text-xs whitespace-nowrap text-muted-foreground">{humanizeEnum(row.original.method)}</span>
        )}
      </div>
    ),
  }),
  col.display({
    id: "reference",
    header: "Reference",
    meta: { className: "hidden lg:table-cell" },
    cell: ({ row }) => (
      <span className="block max-w-52 truncate text-muted-foreground" title={row.original.note ?? undefined}>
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

function OptionSelect({
  value,
  onChange,
  label,
  allLabel,
  options,
}: {
  value: string | undefined;
  onChange: (v: string | null) => void;
  label: string;
  allLabel: string;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <Select value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? null : v)}>
      <SelectTrigger className="w-full sm:w-40" aria-label={label}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function PaymentList() {
  const params = useListParams(EXTRA_KEYS);
  const setParams = useSetListParams();
  const q = usePayments(params);
  const filtered = !!(
    params.search ||
    params.status ||
    params.from ||
    params.to ||
    params.gateway ||
    params.method ||
    params.invoiceId
  );

  return (
    <div className="grid gap-4">
      <PageHeader title="Payments" description="Every payment attempt against your invoices, newest first." />
      <FilterBar
        searchPlaceholder="Search reference, transaction or invoice"
        statusOptions={PAYMENT_STATUSES}
        dateRange
        extraKeys={EXTRA_KEYS}
      >
        <OptionSelect
          value={params.gateway}
          onChange={(v) => setParams({ gateway: v })}
          label="Gateway"
          allLabel="All gateways"
          options={GATEWAY_OPTIONS}
        />
        <OptionSelect
          value={params.method}
          onChange={(v) => setParams({ method: v })}
          label="Method"
          allLabel="All methods"
          options={METHOD_OPTIONS}
        />
      </FilterBar>
      {params.invoiceId && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Showing payments for one invoice.</span>
          <Link href={`/invoices/${params.invoiceId}`} className="font-medium hover:underline">
            Open invoice
          </Link>
          <Button variant="ghost" size="sm" onClick={() => setParams({ invoiceId: null })}>
            <X />
            Show all
          </Button>
        </div>
      )}
      <DataTable
        columns={columns}
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        getRowId={(p) => p.id}
        itemLabel="payments"
        empty={
          filtered
            ? {
                icon: Receipt,
                title: "No matching payments",
                description: "Try different filters or a wider date range.",
                action: <ClearFiltersButton />,
              }
            : {
                icon: Receipt,
                title: "No payments yet",
                description: "Payments appear here when customers pay an invoice or you record one.",
                action: (
                  <Button asChild size="sm" variant="outline">
                    <Link href="/invoices">Go to invoices</Link>
                  </Button>
                ),
              }
        }
      />
    </div>
  );
}
