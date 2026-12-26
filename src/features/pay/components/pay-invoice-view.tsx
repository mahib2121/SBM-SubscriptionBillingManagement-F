import { Ban, CheckCircle2, Mail } from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { DEFAULT_TIMEZONE, formatDate, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

import { PAYABLE_STATUSES } from "../normalize";
import type { PayInvoice } from "../types";
import { PayButton } from "./pay-button";

/**
 * Hosted invoice page body (plan 6.1). Server component: everything is plain formatting, the
 * only client island is `PayButton`. Uses `formatMoney`/`formatDate` directly because `Money` and
 * `DateText` read the logged-in merchant.
 */
export function PayInvoiceView({ token, invoice }: { token: string; invoice: PayInvoice }) {
  const tz = invoice.merchant.timezone || DEFAULT_TIMEZONE;
  const cur = invoice.currency;
  const fmt = (amount: string) => formatMoney(amount, cur);
  const date = (iso: string | null) => formatDate(iso, tz);
  const hasPaid = invoice.amountPaid !== "" && Number(invoice.amountPaid) > 0;
  const period =
    invoice.periodStart && invoice.periodEnd ? `${date(invoice.periodStart)} – ${date(invoice.periodEnd)}` : null;

  return (
    <article className="mx-auto w-full max-w-2xl overflow-hidden rounded-lg border bg-card shadow-xs">
      {/* Merchant + status */}
      <header className="flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-8 sm:py-5">
        <div className="flex min-w-0 items-center gap-3">
          {invoice.merchant.logoUrl ? (
            // Merchant logos come from arbitrary hosts, so next/image remotePatterns can't cover them.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={invoice.merchant.logoUrl}
              alt=""
              className="size-10 shrink-0 rounded-md border bg-background object-contain"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary text-sm font-semibold text-secondary-foreground"
            >
              {invoice.merchant.name.charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-semibold">{invoice.merchant.name}</p>
            <p className="truncate text-sm text-muted-foreground">
              Invoice {invoice.number ? <span className="font-mono">{invoice.number}</span> : null}
            </p>
          </div>
        </div>
        <StatusBadge status={invoice.status} className="shrink-0" />
      </header>

      {/* Amount due hero */}
      <section className="grid gap-1 px-5 pt-5 sm:px-8 sm:pt-6">
        <p className="text-sm text-muted-foreground">
          {invoice.status === "PAID" ? "Amount paid" : invoice.status === "VOID" ? "Invoice total" : "Amount due"}
        </p>
        <p className="tabular text-3xl font-semibold tracking-tight">
          {fmt(invoice.status === "PAID" || invoice.status === "VOID" ? invoice.total : invoice.amountDue)}
        </p>
        {invoice.dueDate && invoice.status !== "PAID" && invoice.status !== "VOID" && (
          <p className={cn("text-sm", invoice.status === "OVERDUE" ? "text-danger" : "text-muted-foreground")}>
            {invoice.status === "OVERDUE" ? "Was due" : "Due"} {date(invoice.dueDate)}
          </p>
        )}
      </section>

      {/* Action / outcome, right under the amount so both fit on a phone screen without scrolling */}
      <section data-pay-action className="px-5 pt-5 pb-1 sm:px-8">
        <PayAction token={token} invoice={invoice} date={date} />
      </section>

      {/* Details */}
      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 px-5 py-6 text-sm sm:grid-cols-2 sm:px-8">
        {(invoice.billToCompany || invoice.billToName) && (
          <Detail label="Billed to">
            {invoice.billToCompany || invoice.billToName}
            {invoice.billToCompany && invoice.billToName && invoice.billToCompany !== invoice.billToName && (
              <span className="block text-muted-foreground">{invoice.billToName}</span>
            )}
          </Detail>
        )}
        {period && <Detail label="Billing period">{period}</Detail>}
        {invoice.issuedAt && <Detail label="Issued">{date(invoice.issuedAt)}</Detail>}
        {invoice.dueDate && <Detail label="Due date">{date(invoice.dueDate)}</Detail>}
      </dl>

      {/* Line items */}
      <section className="border-t px-5 py-5 sm:px-8">
        <h2 className="sr-only">Line items</h2>
        {invoice.lineItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">No line items.</p>
        ) : (
          <ul className="divide-y">
            {invoice.lineItems.map((li, i) => (
              <li key={i} className="flex items-start justify-between gap-4 py-3 text-sm first:pt-0">
                <div className="min-w-0">
                  <p className="break-words">{li.description}</p>
                  {li.quantity !== 1 && (
                    <p className="text-muted-foreground tabular">
                      {li.quantity} × {fmt(li.unitAmount)}
                    </p>
                  )}
                </div>
                <p className="tabular shrink-0 whitespace-nowrap">{fmt(li.amount)}</p>
              </li>
            ))}
          </ul>
        )}

        <dl className="mt-4 grid gap-2 border-t pt-4 text-sm">
          <TotalRow label="Subtotal" value={fmt(invoice.subtotal)} />
          <TotalRow label={invoice.vatRate ? `VAT (${Number(invoice.vatRate)}%)` : "VAT"} value={fmt(invoice.vatAmount)} />
          <TotalRow label="Total" value={fmt(invoice.total)} strong />
          {hasPaid && <TotalRow label="Amount paid" value={`– ${fmt(invoice.amountPaid)}`} />}
          {invoice.status !== "VOID" && (
            <TotalRow label="Amount due" value={fmt(invoice.amountDue)} strong className="border-t pt-2" />
          )}
        </dl>
      </section>
    </article>
  );
}

function PayAction({ token, invoice, date }: { token: string; invoice: PayInvoice; date: (iso: string | null) => string }) {
  if (invoice.canPay && invoice.amountDue) {
    return <PayButton token={token} amountDue={invoice.amountDue} currency={invoice.currency} />;
  }
  if (invoice.status === "PAID") {
    return (
      <Outcome icon={<CheckCircle2 className="size-5 text-success" />}>
        {invoice.paidAt ? `Paid on ${date(invoice.paidAt)}, thank you.` : "This invoice is paid, thank you."}
      </Outcome>
    );
  }
  if (invoice.status === "VOID") {
    return <Outcome icon={<Ban className="size-5 text-muted-foreground" />}>This invoice was cancelled.</Outcome>;
  }
  if (PAYABLE_STATUSES.includes(invoice.status) || invoice.onlinePaymentEnabled === false) {
    const email = invoice.merchant.email;
    return (
      <Outcome icon={<Mail className="size-5 text-muted-foreground" />}>
        Online payment isn&apos;t available for this invoice.{" "}
        {email ? (
          <>
            Contact{" "}
            <a href={`mailto:${email}`} className="font-medium text-foreground underline underline-offset-4">
              {email}
            </a>{" "}
            to pay by bank transfer.
          </>
        ) : (
          <>Contact {invoice.merchant.name} to pay by bank transfer.</>
        )}
      </Outcome>
    );
  }
  return <Outcome icon={<Ban className="size-5 text-muted-foreground" />}>This invoice can&apos;t be paid online.</Outcome>;
}

function Outcome({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <p>{children}</p>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

function TotalRow({
  label,
  value,
  strong,
  className,
}: {
  label: string;
  value: string;
  strong?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4", strong && "font-semibold", className)}>
      <dt className={cn(!strong && "text-muted-foreground")}>{label}</dt>
      <dd className="tabular whitespace-nowrap">{value}</dd>
    </div>
  );
}
