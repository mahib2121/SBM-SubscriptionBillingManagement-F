"use client";

import Link from "next/link";
import { FileQuestion } from "lucide-react";

import { DetailSkeleton, EmptyState, ErrorState, PageHeader, StatusBadge } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/errors";

import { useInvoice } from "../hooks";
import { InvoiceActions } from "./invoice-actions";
import { InvoiceDocument } from "./invoice-document";
import { InvoicePayments } from "./invoice-payments";

const BREADCRUMB_ROOT = { label: "Invoices", href: "/invoices" };

export function InvoiceDetail({ id }: { id: string }) {
  const q = useInvoice(id);

  if (q.isLoading) return <DetailSkeleton />;

  if (q.error || !q.data) {
    const e = getApiError(q.error);
    if (e.status === 404) {
      return (
        <div className="grid gap-4">
          <PageHeader title="Invoice" breadcrumb={[BREADCRUMB_ROOT, { label: "Not found" }]} />
          <EmptyState
            icon={FileQuestion}
            title="Invoice not found"
            description="It may belong to another business, or the link is wrong."
            action={
              <Button asChild variant="outline">
                <Link href="/invoices">Back to invoices</Link>
              </Button>
            }
          />
        </div>
      );
    }
    return (
      <div className="grid gap-4">
        <PageHeader title="Invoice" breadcrumb={[BREADCRUMB_ROOT, { label: "Error" }]} />
        <ErrorState title="Could not load this invoice" error={q.error} onRetry={() => q.refetch()} />
      </div>
    );
  }

  const invoice = q.data;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={invoice.number}
        breadcrumb={[BREADCRUMB_ROOT, { label: invoice.number }]}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link href={`/customers/${invoice.customerId}`} className="hover:text-foreground hover:underline">
              {invoice.billToName}
            </Link>
            {invoice.subscriptionId && (
              <Link href={`/subscriptions/${invoice.subscriptionId}`} className="hover:text-foreground hover:underline">
                View subscription
              </Link>
            )}
          </span>
        }
      >
        <div>
          <StatusBadge status={invoice.status} />
        </div>
      </PageHeader>

      <InvoiceActions invoice={invoice} />
      <InvoiceDocument invoice={invoice} />
      <InvoicePayments invoiceId={invoice.id} />
    </div>
  );
}
