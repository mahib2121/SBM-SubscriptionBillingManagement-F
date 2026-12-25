"use client";

import { DateText, Money, StatusBadge } from "@/components/shared";
import { useMerchant } from "@/features/merchant/hooks";
import { cn } from "@/lib/utils";

import type { Invoice } from "../types";

/** Strip trailing zeros from a percentage string: "15.00" → "15", "7.50" → "7.5". */
function formatRate(rate: string): string {
  if (!/^\d+(\.\d+)?$/.test(rate)) return rate;
  return rate.includes(".") ? rate.replace(/\.?0+$/, "") : rate;
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 content-start gap-1">
      <p className="text-xs font-medium tracking-wide text-muted-foreground">{title}</p>
      <div className="grid min-w-0 gap-0.5 text-sm break-words">{children}</div>
    </div>
  );
}

function TotalRow({
  label,
  children,
  strong,
  className,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  strong?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4", strong && "font-semibold", className)}>
      <dt className={cn(!strong && "text-muted-foreground")}>{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}

/** The invoice laid out like the printed copy (plan 5.4). */
export function InvoiceDocument({ invoice }: { invoice: Invoice }) {
  const merchant = useMerchant().data;
  const lines = [...(invoice.lineItems ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const cur = invoice.currency;
  const isVoid = invoice.status === "VOID";

  return (
    <article className="relative overflow-hidden rounded-lg border bg-card p-4 shadow-xs sm:p-8" aria-label={`Invoice ${invoice.number}`}>
      {isVoid && (
        <div
          aria-hidden
          className="pointer-events-none absolute top-6 right-[-3rem] rotate-12 border-2 border-danger/50 px-16 py-1 text-lg font-bold tracking-widest text-danger/60"
        >
          VOID
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="grid gap-1">
          <p className="text-lg font-semibold">{merchant?.name ?? "Invoice"}</p>
          {merchant?.address && <p className="text-sm whitespace-pre-line text-muted-foreground">{merchant.address}</p>}
          <div className="text-sm text-muted-foreground">
            {merchant?.email && <p>{merchant.email}</p>}
            {merchant?.phone && <p>{merchant.phone}</p>}
            {merchant?.vatNumber && <p>VAT/BIN: {merchant.vatNumber}</p>}
          </div>
        </div>
        <div className="grid gap-1 sm:text-right">
          <p className="text-2xl font-semibold tracking-tight">Invoice</p>
          <p className="text-sm font-medium tabular">{invoice.number}</p>
          <div className="sm:justify-self-end">
            <StatusBadge status={invoice.status} />
          </div>
        </div>
      </header>

      <hr className="my-6" />

      {/* Bill to + dates */}
      <section className="grid gap-6 sm:grid-cols-2">
        <Block title="Bill to">
          <p className="font-medium">{invoice.billToName}</p>
          {invoice.billToCompany && <p>{invoice.billToCompany}</p>}
          {invoice.billToAddress && <p className="whitespace-pre-line text-muted-foreground">{invoice.billToAddress}</p>}
          <p className="text-muted-foreground">{invoice.billToEmail}</p>
          {invoice.billToVatNumber && <p className="text-muted-foreground">VAT/BIN: {invoice.billToVatNumber}</p>}
        </Block>
        <dl className="grid content-start gap-2 text-sm sm:justify-self-end sm:min-w-64">
          <TotalRow label="Issue date">
            <DateText value={invoice.issuedAt} />
          </TotalRow>
          <TotalRow label="Due date">
            <DateText value={invoice.dueDate} />
          </TotalRow>
          {(invoice.periodStart || invoice.periodEnd) && (
            <TotalRow label="Period">
              <span className="whitespace-nowrap">
                <DateText value={invoice.periodStart} /> – <DateText value={invoice.periodEnd} />
              </span>
            </TotalRow>
          )}
          {invoice.paidAt && (
            <TotalRow label="Paid on">
              <DateText value={invoice.paidAt} />
            </TotalRow>
          )}
          {invoice.voidedAt && (
            <TotalRow label="Voided on">
              <DateText value={invoice.voidedAt} />
            </TotalRow>
          )}
        </dl>
      </section>

      {/* Line items */}
      <section className="mt-8" aria-label="Line items">
        <div className="hidden grid-cols-[1fr_4rem_8rem_8rem] gap-3 border-b pb-2 text-xs font-medium text-muted-foreground sm:grid">
          <span>Description</span>
          <span className="text-right">Qty</span>
          <span className="text-right">Unit price</span>
          <span className="text-right">Amount</span>
        </div>
        {lines.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">No line items.</p>
        ) : (
          <ul className="divide-y">
            {lines.map((line) => (
              <li key={line.id} className="grid gap-1 py-3 text-sm sm:grid-cols-[1fr_4rem_8rem_8rem] sm:gap-3">
                <span className="min-w-0 break-words">{line.description}</span>
                <span className="text-muted-foreground sm:text-right sm:text-foreground">
                  <span className="sm:hidden">Qty </span>
                  <span className="tabular">{line.quantity}</span>
                  <span className="sm:hidden">
                    {" × "}
                    <Money amount={line.unitAmount} currency={cur} />
                  </span>
                </span>
                <span className="hidden text-right sm:block">
                  <Money amount={line.unitAmount} currency={cur} />
                </span>
                <span className="font-medium sm:text-right sm:font-normal">
                  <Money amount={line.amount} currency={cur} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Totals */}
      <section className="mt-4 flex justify-end border-t pt-4" aria-label="Totals">
        <dl className="grid w-full gap-2 text-sm sm:w-72">
          <TotalRow label="Subtotal">
            <Money amount={invoice.subtotal} currency={cur} />
          </TotalRow>
          <TotalRow label={`VAT (${formatRate(invoice.vatRate)}%)`}>
            <Money amount={invoice.vatAmount} currency={cur} />
          </TotalRow>
          <TotalRow label="Total" strong className="border-t pt-2">
            <Money amount={invoice.total} currency={cur} />
          </TotalRow>
          <TotalRow label="Amount paid">
            <Money amount={invoice.amountPaid} currency={cur} />
          </TotalRow>
          <TotalRow label="Amount due" strong className="rounded-md bg-muted px-3 py-2 text-base">
            <Money amount={invoice.amountDue} currency={cur} />
          </TotalRow>
        </dl>
      </section>

      {isVoid && invoice.voidReason && (
        <p className="mt-6 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Void reason:</span> {invoice.voidReason}
        </p>
      )}
    </article>
  );
}
