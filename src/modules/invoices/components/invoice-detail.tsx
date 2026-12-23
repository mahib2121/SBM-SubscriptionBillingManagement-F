"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  CircleDollarSign,
  Download,
  Link2,
  ReceiptText,
  Send,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailSkeleton } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { ResourceErrorState } from "@/components/shared/resource-error-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PermissionGate } from "@/components/shared/permission-gate";
import { formatDate, formatDateTime } from "@/lib/format/dates";
import { formatMoney, remainingAmount } from "@/lib/format/money";
import { STATUS_LABELS } from "@/lib/constants";
import { useMerchant } from "@/providers/merchant-provider";
import {
  useFetchInvoicePdf,
  useInvoice,
  useSendInvoice,
} from "@/modules/invoices/hooks/use-invoices";
import { VoidInvoiceDialog } from "@/modules/invoices/components/void-invoice-dialog";
import { PayLinkDialog } from "@/modules/invoices/components/pay-link-dialog";
import { RecordPaymentDialog } from "@/modules/payments/components/record-payment-dialog";

const SENDABLE = new Set(["DRAFT"]);
const VOIDABLE = new Set(["DRAFT", "OPEN", "OVERDUE"]);
const PAYABLE = new Set(["OPEN", "PARTIALLY_PAID", "OVERDUE"]);

function openPdfResult(result: { kind: "blob"; blob: Blob } | { kind: "url"; url: string }, filename: string) {
  if (result.kind === "url") {
    const anchor = document.createElement("a");
    anchor.href = result.url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    return;
  }
  const objectUrl = URL.createObjectURL(result.blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
}

export function InvoiceDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const query = useInvoice(id);
  const { membership } = useMerchant();
  const sendMutation = useSendInvoice();
  const pdfMutation = useFetchInvoicePdf();

  const [sendOpen, setSendOpen] = useState(false);
  const [voidOpen, setVoidOpen] = useState(false);
  const [payLinkOpen, setPayLinkOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  if (query.isPending) return <DetailSkeleton />;

  if (query.isError || !query.data) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/invoices">
            <ArrowLeft />
            Invoices
          </Link>
        </Button>
        <div className="rounded-xl border bg-card">
          <ResourceErrorState
            error={query.error}
            resourceName="Invoice"
            onRetry={() => void query.refetch()}
          />
        </div>
      </div>
    );
  }

  const invoice = query.data;
  const balance = remainingAmount(invoice.total, invoice.amountPaid);
  const hasBalance = Number(balance) > 0;
  const lineItems = invoice.lineItems ?? [];
  const payments = invoice.payments ?? [];
  const canSend = SENDABLE.has(invoice.status);
  const canVoid = VOIDABLE.has(invoice.status);
  const canPay = PAYABLE.has(invoice.status) && hasBalance;
  const canShareLink = PAYABLE.has(invoice.status);
  const subscriptionLabel =
    invoice.subscription?.plan?.name ??
    (invoice.subscriptionId ? "View subscription" : "No subscription");

  async function handleDownload() {
    try {
      const result = await pdfMutation.mutateAsync(invoice.id);
      openPdfResult(result, `${invoice.number}.pdf`);
    } catch {
      // The mutation's onError already surfaces the message as a toast.
    }
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/invoices">
          <ArrowLeft />
          Invoices
        </Link>
      </Button>

      <PageHeader
        title={`Invoice ${invoice.number}`}
        description={
          invoice.customer
            ? `${invoice.customer.name} · ${invoice.customer.email}`
            : invoice.billToName
              ? `${invoice.billToName} · ${invoice.billToEmail ?? ""}`
              : "Customer invoice"
        }
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => void handleDownload()}
              loading={pdfMutation.isPending}
            >
              {!pdfMutation.isPending ? <Download /> : null}
              Download PDF
            </Button>
            <PermissionGate capability="invoices.manage">
              {canShareLink ? (
                <Button variant="outline" onClick={() => setPayLinkOpen(true)}>
                  <Link2 />
                  Payment link
                </Button>
              ) : null}
              {canSend ? (
                <Button variant="outline" onClick={() => setSendOpen(true)}>
                  <Send />
                  Send invoice
                </Button>
              ) : null}
            </PermissionGate>
            <PermissionGate capability="payments.record">
              {canPay ? (
                <Button onClick={() => setPaymentOpen(true)}>
                  <CircleDollarSign />
                  Record payment
                </Button>
              ) : null}
            </PermissionGate>
            <PermissionGate capability="invoices.void">
              {canVoid ? (
                <Button variant="outline" onClick={() => setVoidOpen(true)}>
                  <Ban />
                  Void
                </Button>
              ) : null}
            </PermissionGate>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={invoice.status} />
        {invoice.status === "OVERDUE" ? (
          <span className="text-xs font-medium text-red-600">
            Past due since {formatDate(invoice.dueDate)}
          </span>
        ) : null}
        {invoice.status === "PAID" && invoice.paidAt ? (
          <span className="text-xs text-muted-foreground">
            Paid on {formatDateTime(invoice.paidAt)}
          </span>
        ) : null}
      </div>

      {invoice.status === "DRAFT" ? (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          This invoice is still a draft. Send it to mark it as open and email the payment
          link to the customer.
        </div>
      ) : null}

      {invoice.status === "VOID" ? (
        <div className="rounded-lg border bg-card px-4 py-3 text-sm text-zinc-700">
          <span className="font-medium text-zinc-900">This invoice was voided</span>
          {invoice.voidedAt ? ` on ${formatDateTime(invoice.voidedAt)}` : ""}.
          {invoice.voidReason ? ` Reason: ${invoice.voidReason}` : ""}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Invoice</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Billed by
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-zinc-900">
                    {membership?.merchant.name ?? "Merchant"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Bill to
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-zinc-900">
                    {invoice.billToName ?? invoice.customer?.name ?? "Customer"}
                  </p>
                  {invoice.billToCompany ? (
                    <p className="mt-0.5 text-sm text-zinc-600">{invoice.billToCompany}</p>
                  ) : null}
                  {invoice.billToEmail || invoice.customer?.email ? (
                    <p className="mt-0.5 break-all text-sm text-zinc-600">
                      {invoice.billToEmail ?? invoice.customer?.email}
                    </p>
                  ) : null}
                  {invoice.billToAddress ? (
                    <p className="mt-0.5 whitespace-pre-line text-sm leading-relaxed text-zinc-600">
                      {invoice.billToAddress}
                    </p>
                  ) : null}
                  {invoice.billToVatNumber ? (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      VAT / BIN: {invoice.billToVatNumber}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-px overflow-hidden rounded-lg border bg-border text-sm sm:grid-cols-4">
                <div className="bg-card p-3.5">
                  <p className="text-xs text-muted-foreground">Issue date</p>
                  <p className="mt-1 font-medium text-zinc-900">
                    {formatDate(invoice.issuedAt ?? invoice.createdAt)}
                  </p>
                </div>
                <div className="bg-card p-3.5">
                  <p className="text-xs text-muted-foreground">Due date</p>
                  <p className="mt-1 font-medium text-zinc-900">{formatDate(invoice.dueDate)}</p>
                </div>
                <div className="bg-card p-3.5">
                  <p className="text-xs text-muted-foreground">Service period</p>
                  <p className="mt-1 font-medium text-zinc-900">
                    {formatDate(invoice.periodStart)} – {formatDate(invoice.periodEnd)}
                  </p>
                </div>
                <div className="bg-card p-3.5">
                  <p className="text-xs text-muted-foreground">Currency</p>
                  <p className="mt-1 font-medium text-zinc-900">{invoice.currency}</p>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Unit price</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lineItems.length === 0 ? (
                      <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={4} className="py-6 text-center text-sm text-muted-foreground">
                          Line items were not included in this invoice response.
                        </TableCell>
                      </TableRow>
                    ) : (
                      lineItems.map((item) => (
                        <TableRow key={item.id} className="hover:bg-transparent">
                          <TableCell className="font-medium text-zinc-900">
                            {item.description}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {item.quantity}
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap tabular-nums">
                            {formatMoney(item.unitAmount, invoice.currency)}
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap tabular-nums">
                            {formatMoney(item.amount, invoice.currency)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="flex justify-end">
                <div className="w-full max-w-xs space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="tabular-nums">
                      {formatMoney(invoice.subtotal, invoice.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-muted-foreground">
                      VAT ({Number(invoice.vatRate).toFixed(2).replace(/\.00$/, "")}%)
                    </span>
                    <span className="tabular-nums">
                      {formatMoney(invoice.vatAmount, invoice.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-6 border-t pt-2.5 text-base font-semibold text-zinc-950">
                    <span>Total</span>
                    <span className="tabular-nums">
                      {formatMoney(invoice.total, invoice.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-muted-foreground">Amount paid</span>
                    <span className="tabular-nums">
                      {formatMoney(invoice.amountPaid, invoice.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-6 rounded-lg bg-zinc-50 px-3 py-2 font-semibold text-zinc-950">
                    <span>Balance due</span>
                    <span className="tabular-nums">
                      {invoice.status === "VOID"
                        ? "—"
                        : formatMoney(balance, invoice.currency)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {payments.length === 0 ? (
                <EmptyState
                  icon={<ReceiptText />}
                  title="No payments recorded"
                  description="Payments made through the gateway or recorded manually will appear here."
                  className="py-8"
                />
              ) : (
                <div className="divide-y rounded-lg border">
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-900">
                          {formatMoney(payment.amount, payment.currency)}{" "}
                          <span className="font-normal text-muted-foreground">
                            · {payment.method ? STATUS_LABELS[payment.method] ?? payment.method : "Payment"}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {payment.paidAt
                            ? formatDateTime(payment.paidAt)
                            : `Created ${formatDateTime(payment.createdAt)}`}
                          {payment.reference ? ` · Ref ${payment.reference}` : ""}
                          {payment.recordedBy?.name ? ` · by ${payment.recordedBy.name}` : ""}
                        </p>
                      </div>
                      <StatusBadge status={payment.status} />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Payment summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">
                  {invoice.status === "VOID" ? "Voided invoice" : hasBalance ? "Outstanding balance" : "Balance"}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                  {invoice.status === "VOID"
                    ? "—"
                    : formatMoney(balance, invoice.currency)}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 border-t pt-4">
                <span className="text-muted-foreground">Invoice total</span>
                <span className="font-medium tabular-nums">
                  {formatMoney(invoice.total, invoice.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Amount paid</span>
                <span className="font-medium tabular-nums">
                  {formatMoney(invoice.amountPaid, invoice.currency)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Linked records</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              {invoice.customerId ? (
                <Link
                  href={`/customers/${invoice.customerId}`}
                  className="flex items-start gap-3 rounded-lg border p-3.5 transition-colors hover:bg-zinc-50"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <UserRound className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-muted-foreground">Customer</span>
                    <span className="mt-0.5 block truncate text-sm font-medium text-zinc-900">
                      {invoice.customer?.name ?? invoice.billToName ?? "View customer"}
                    </span>
                  </span>
                </Link>
              ) : null}
              {invoice.subscriptionId ? (
                <Link
                  href={`/subscriptions/${invoice.subscriptionId}`}
                  className="flex items-start gap-3 rounded-lg border p-3.5 transition-colors hover:bg-zinc-50"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600">
                    <ReceiptText className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-muted-foreground">Subscription</span>
                    <span className="mt-0.5 block truncate text-sm font-medium text-zinc-900">
                      {subscriptionLabel}
                    </span>
                  </span>
                </Link>
              ) : null}
              <div className="border-t pt-4">
                <p className="text-xs text-muted-foreground">Invoice ID</p>
                <p className="mt-1 break-all font-mono text-xs text-zinc-600">{invoice.id}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={sendOpen}
        onOpenChange={setSendOpen}
        title="Send this invoice?"
        description={`Invoice ${invoice.number} will be marked as open and emailed to ${invoice.billToEmail ?? invoice.customer?.email ?? "the customer"} with a payment link.`}
        confirmLabel="Send invoice"
        loading={sendMutation.isPending}
        onConfirm={() => {
          sendMutation.mutate(invoice.id, {
            onSettled: () => setSendOpen(false),
          });
        }}
      />
      <VoidInvoiceDialog open={voidOpen} onOpenChange={setVoidOpen} invoice={invoice} />
      <PayLinkDialog open={payLinkOpen} onOpenChange={setPayLinkOpen} invoice={invoice} />
      <RecordPaymentDialog open={paymentOpen} onOpenChange={setPaymentOpen} invoice={invoice} />
    </div>
  );
}
