"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  ReceiptText,
  Repeat2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailSkeleton } from "@/components/shared/loading-state";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { ResourceErrorState } from "@/components/shared/resource-error-state";
import { PermissionGate } from "@/components/shared/permission-gate";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDate } from "@/lib/format/dates";
import { formatMoney } from "@/lib/format/money";
import { STATUS_LABELS } from "@/lib/constants";
import {
  useCustomer,
  useCustomerSubscriptions,
} from "@/modules/customers/hooks/use-customers";
import { CustomerFormSheet } from "@/modules/customers/components/customer-form-sheet";

export function CustomerDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const query = useCustomer(id);
  const subscriptionsQuery = useCustomerSubscriptions(id);
  const [editOpen, setEditOpen] = useState(false);

  if (query.isPending) return <DetailSkeleton />;

  if (query.isError || !query.data) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/customers">
            <ArrowLeft />
            Customers
          </Link>
        </Button>
        <div className="rounded-xl border bg-card">
          <ResourceErrorState
            error={query.error}
            resourceName="Customer"
            onRetry={() => void query.refetch()}
          />
        </div>
      </div>
    );
  }

  const customer = query.data;
  const subscriptions = subscriptionsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/customers">
          <ArrowLeft />
          Customers
        </Link>
      </Button>

      <PageHeader
        title={customer.name}
        description={customer.company || customer.email}
        actions={
          <PermissionGate capability="customers.manage">
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil />
              Edit customer
            </Button>
          </PermissionGate>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between gap-3">
              <CardTitle>Subscriptions</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href="/subscriptions?new=1">
                  <Plus />
                  New subscription
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              {subscriptionsQuery.isPending ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="h-16 animate-pulse rounded-lg bg-zinc-100" />
                  ))}
                </div>
              ) : subscriptionsQuery.isError ? (
                <ErrorState
                  message={getErrorMessage(subscriptionsQuery.error)}
                  onRetry={() => void subscriptionsQuery.refetch()}
                  className="py-8"
                />
              ) : subscriptions.length === 0 ? (
                <EmptyState
                  icon={<Repeat2 />}
                  title="No subscriptions yet"
                  description="Create a subscription to start billing this customer on a recurring plan."
                  className="py-8"
                />
              ) : (
                <div className="divide-y rounded-lg border">
                  {subscriptions.map((subscription) => {
                    const interval =
                      STATUS_LABELS[subscription.interval]?.toLowerCase() ??
                      subscription.interval.toLowerCase();
                    return (
                      <Link
                        key={subscription.id}
                        href={`/subscriptions/${subscription.id}`}
                        className="flex flex-col gap-2 px-4 py-3 transition-colors first:rounded-t-lg last:rounded-b-lg hover:bg-zinc-50 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-zinc-900">
                            {subscription.plan?.name ?? "Subscription"}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {formatMoney(subscription.amount, subscription.currency)} every{" "}
                            {subscription.intervalCount > 1
                              ? `${subscription.intervalCount} ${interval}s`
                              : interval}{" "}
                            · renews {formatDate(subscription.nextBillingAt)}
                          </p>
                        </div>
                        <StatusBadge status={subscription.status} />
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Billing records</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Link
                  href={`/invoices?customerId=${encodeURIComponent(customer.id)}`}
                  className="flex items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-zinc-50"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <ReceiptText className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-zinc-900">Invoices</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      View invoices filtered to this customer.
                    </span>
                  </span>
                </Link>
                <Link
                  href="/payments"
                  className="flex items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-zinc-50"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Repeat2 className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-zinc-900">Payments</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      Open the payment ledger to review recorded payments.
                    </span>
                  </span>
                </Link>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Invoices can be filtered to this customer. The billing API does not expose
                a customer filter for payments, so payments open in the full ledger.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Contact & billing details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4 text-sm">
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Billing email</p>
                <p className="mt-0.5 break-all text-zinc-900">{customer.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="mt-0.5 text-zinc-900">{customer.phone || "Not provided"}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Building2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Company</p>
                <p className="mt-0.5 text-zinc-900">{customer.company || "Not provided"}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Billing address</p>
                <p className="mt-0.5 whitespace-pre-line leading-relaxed text-zinc-900">
                  {customer.billingAddress || "Not provided"}
                </p>
              </div>
            </div>
            <div className="border-t pt-4">
              <p className="text-xs text-muted-foreground">VAT / BIN number</p>
              <p className="mt-1 text-zinc-900">{customer.vatNumber || "Not provided"}</p>
            </div>
            <div className="border-t pt-4">
              <p className="text-xs text-muted-foreground">Customer since</p>
              <p className="mt-1 text-zinc-900">{formatDate(customer.createdAt)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <CustomerFormSheet open={editOpen} onOpenChange={setEditOpen} customer={customer} />
    </div>
  );
}
