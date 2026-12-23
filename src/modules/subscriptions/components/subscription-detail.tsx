"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CircleSlash,
  FileText,
  Pause,
  Play,
  ReceiptText,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailSkeleton } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { ResourceErrorState } from "@/components/shared/resource-error-state";
import { PermissionGate } from "@/components/shared/permission-gate";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatDate, formatDateTime } from "@/lib/format/dates";
import { formatMoney } from "@/lib/format/money";
import { STATUS_LABELS } from "@/lib/constants";
import {
  usePauseSubscription,
  useResumeSubscription,
  useSubscription,
} from "@/modules/subscriptions/hooks/use-subscriptions";
import { CancelSubscriptionDialog } from "@/modules/subscriptions/components/cancel-subscription-dialog";

const EVENT_LABELS: Record<string, string> = {
  CREATED: "Subscription created",
  TRIAL_STARTED: "Trial started",
  TRIAL_ENDED: "Trial ended",
  ACTIVATED: "Activated",
  RENEWED: "Renewed",
  PAST_DUE: "Marked past due",
  PAUSED: "Paused",
  RESUMED: "Resumed",
  PLAN_CHANGED: "Plan changed",
  CANCEL_SCHEDULED: "Cancellation scheduled",
  CANCELED: "Canceled",
  EXPIRED: "Expired",
};

export function SubscriptionDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const query = useSubscription(id);
  const pauseMutation = usePauseSubscription();
  const resumeMutation = useResumeSubscription();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  if (query.isPending) return <DetailSkeleton />;

  if (query.isError || !query.data) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/subscriptions">
            <ArrowLeft />
            Subscriptions
          </Link>
        </Button>
        <div className="rounded-xl border bg-card">
          <ResourceErrorState
            error={query.error}
            resourceName="Subscription"
            onRetry={() => void query.refetch()}
          />
        </div>
      </div>
    );
  }

  const subscription = query.data;
  const interval =
    STATUS_LABELS[subscription.interval]?.toLowerCase() ??
    subscription.interval.toLowerCase();
  const unit = subscription.intervalCount === 1 ? interval : `${interval}s`;
  const canCancel = !["CANCELED", "EXPIRED"].includes(subscription.status);
  const canPause = subscription.status === "ACTIVE" && !subscription.cancelAtPeriodEnd;
  const canResume = subscription.status === "PAUSED";
  const events = [...(subscription.events ?? [])].sort(
    (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime(),
  );
  const invoices = subscription.invoices ?? [];

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/subscriptions">
          <ArrowLeft />
          Subscriptions
        </Link>
      </Button>

      <PageHeader
        title={subscription.plan?.name ?? "Subscription"}
        description={
          subscription.customer
            ? `${subscription.customer.name} · ${subscription.customer.email}`
            : "Recurring subscription"
        }
        actions={
          <PermissionGate capability="subscriptions.manage">
            {canResume ? (
              <Button variant="outline" onClick={() => setResumeOpen(true)}>
                <Play />
                Resume
              </Button>
            ) : null}
            {canPause ? (
              <Button variant="outline" onClick={() => setPauseOpen(true)}>
                <Pause />
                Pause
              </Button>
            ) : null}
            {canCancel ? (
              <Button variant="outline" onClick={() => setCancelOpen(true)}>
                <CircleSlash />
                {subscription.cancelAtPeriodEnd ? "Change cancellation" : "Cancel"}
              </Button>
            ) : null}
          </PermissionGate>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={subscription.status} />
        {subscription.cancelAtPeriodEnd && subscription.status !== "CANCELED" ? (
          <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
            Cancels at period end · {formatDate(subscription.currentPeriodEnd)}
          </span>
        ) : null}
        {subscription.pendingPlanId ? (
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            Plan change scheduled for next period
          </span>
        ) : null}
      </div>

      {subscription.status === "PAST_DUE" ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          This subscription is past due because an invoice was not paid by its due
          date. Record the payment or void the invoice to resolve the balance.
        </div>
      ) : null}

      {subscription.status === "PAUSED" ? (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
          This subscription is paused and is not generating invoices. Resuming starts a
          fresh billing period from the resume date.
        </div>
      ) : null}

      {subscription.cancelReason ? (
        <div className="rounded-lg border bg-card px-4 py-3 text-sm">
          <span className="font-medium text-zinc-900">Cancellation reason:</span>{" "}
          <span className="text-muted-foreground">{subscription.cancelReason}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-medium text-muted-foreground">Recurring price</p>
          <p className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-950">
            {formatMoney(subscription.amount, subscription.currency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            every {subscription.intervalCount > 1 ? `${subscription.intervalCount} ` : ""}
            {unit}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-muted-foreground">Current period</p>
          <p className="mt-1.5 text-sm font-semibold text-zinc-950">
            {formatDate(subscription.currentPeriodStart)} –{" "}
            {formatDate(subscription.currentPeriodEnd)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Next billing: {formatDate(subscription.nextBillingAt)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-muted-foreground">Started</p>
          <p className="mt-1.5 text-sm font-semibold text-zinc-950">
            {formatDate(subscription.startDate)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {subscription.trialEnd
              ? `Trial ended ${formatDate(subscription.trialEnd)}`
              : "No trial on this subscription"}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-muted-foreground">One-time setup fee</p>
          <p className="mt-1.5 text-sm font-semibold text-zinc-950">
            {Number(subscription.setupFee) > 0
              ? formatMoney(subscription.setupFee, subscription.currency)
              : "None"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Billing anchor day: {subscription.billingAnchorDay ?? "—"}
          </p>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between gap-3">
              <CardTitle>Invoices</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/invoices">All invoices →</Link>
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              {invoices.length === 0 ? (
                <EmptyState
                  icon={<ReceiptText />}
                  title="No invoices yet"
                  description="Invoices appear here when the trial ends or when a billing period is charged."
                  className="py-8"
                />
              ) : (
                <div className="divide-y rounded-lg border">
                  {invoices.map((invoice) => (
                    <Link
                      key={invoice.id}
                      href={`/invoices/${invoice.id}`}
                      className="flex flex-col gap-2 px-4 py-3 transition-colors first:rounded-t-lg last:rounded-b-lg hover:bg-zinc-50 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-sm font-medium text-zinc-900">
                          <FileText className="size-3.5 text-muted-foreground" />
                          {invoice.number}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Due {formatDate(invoice.dueDate)} ·{" "}
                          {formatMoney(invoice.total, invoice.currency)}
                          {Number(invoice.amountPaid) > 0
                            ? ` · paid ${formatMoney(invoice.amountPaid, invoice.currency)}`
                            : ""}
                        </p>
                      </div>
                      <StatusBadge status={invoice.status} />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lifecycle history</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {events.length === 0 ? (
                <EmptyState
                  icon={<CalendarClock />}
                  title="No lifecycle events recorded"
                  description="Status changes, renewals and cancellations will be listed here."
                  className="py-8"
                />
              ) : (
                <ol className="relative space-y-5 border-l border-zinc-200 pl-5">
                  {events.map((event) => (
                    <li key={event.id} className="relative">
                      <span
                        className="absolute top-1.5 -left-[25px] size-2.5 rounded-full border-2 border-card bg-indigo-500"
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <p className="text-sm font-medium text-zinc-900">
                          {EVENT_LABELS[event.type] ?? event.type}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(event.occurredAt)}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {event.fromStatus
                          ? `${STATUS_LABELS[event.fromStatus] ?? event.fromStatus} → ${event.toStatus ? (STATUS_LABELS[event.toStatus] ?? event.toStatus) : "Unknown"}`
                          : `Status: ${event.toStatus ? (STATUS_LABELS[event.toStatus] ?? event.toStatus) : "Unknown"}`}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {subscription.customer ? (
                <Link
                  href={`/customers/${subscription.customer.id}`}
                  className="flex items-start gap-3 rounded-lg border p-3.5 transition-colors hover:bg-zinc-50"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <UserRound className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-zinc-900">
                      {subscription.customer.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {subscription.customer.email}
                    </span>
                  </span>
                </Link>
              ) : (
                <p className="text-sm text-muted-foreground">Customer details unavailable.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Plan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Plan</span>
                <Link
                  href={`/plans/${subscription.planId}`}
                  className="font-medium text-zinc-900 hover:text-primary hover:underline"
                >
                  {subscription.plan?.name ?? "View plan"}
                </Link>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Billing cadence</span>
                <span className="text-right">
                  Every {subscription.intervalCount > 1 ? `${subscription.intervalCount} ` : ""}
                  {unit}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Currency</span>
                <span>{subscription.currency}</span>
              </div>
              <div className="border-t pt-4">
                <p className="text-muted-foreground">Subscription ID</p>
                <p className="mt-1 break-all font-mono text-xs text-zinc-600">
                  {subscription.id}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <CancelSubscriptionDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        subscription={subscription}
      />
      <ConfirmDialog
        open={pauseOpen}
        onOpenChange={setPauseOpen}
        title="Pause this subscription?"
        description="Billing stops while the subscription is paused and no invoices are generated. You can resume it later, which starts a new billing period from the resume date."
        confirmLabel="Pause subscription"
        loading={pauseMutation.isPending}
        onConfirm={() => {
          pauseMutation.mutate(subscription.id, {
            onSettled: () => setPauseOpen(false),
          });
        }}
      />
      <ConfirmDialog
        open={resumeOpen}
        onOpenChange={setResumeOpen}
        title="Resume this subscription?"
        description={`${subscription.plan?.name ?? "This subscription"} will become active again and a new billing period starts today.`}
        confirmLabel="Resume subscription"
        loading={resumeMutation.isPending}
        onConfirm={() => {
          resumeMutation.mutate(subscription.id, {
            onSettled: () => setResumeOpen(false),
          });
        }}
      />
    </div>
  );
}
