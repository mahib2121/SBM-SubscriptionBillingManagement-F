"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CircleDollarSign,
  Clock3,
  FileText,
  Layers,
  Plus,
  ReceiptText,
  Repeat2,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { CardsSkeleton } from "@/components/shared/loading-state";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { PermissionGate } from "@/components/shared/permission-gate";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDate } from "@/lib/format/dates";
import { formatMoney } from "@/lib/format/money";
import { useAuth } from "@/providers/auth-provider";
import { useMerchant } from "@/providers/merchant-provider";
import { useAnalyticsSummary } from "@/modules/analytics/hooks/use-analytics";
import { useInvoices } from "@/modules/invoices/hooks/use-invoices";
import { useSubscriptions } from "@/modules/subscriptions/hooks/use-subscriptions";

const quickActions = [
  {
    label: "Add customer",
    description: "Create a billing profile",
    href: "/customers?new=1",
    icon: Users,
    capability: "customers.manage" as const,
  },
  {
    label: "Create plan",
    description: "Set pricing and billing cadence",
    href: "/plans?new=1",
    icon: Layers,
    capability: "plans.manage" as const,
  },
  {
    label: "New subscription",
    description: "Put a customer on a plan",
    href: "/subscriptions?new=1",
    icon: Repeat2,
    capability: "subscriptions.manage" as const,
  },
  {
    label: "Review invoices",
    description: "Send, void or collect payment",
    href: "/invoices",
    icon: FileText,
    capability: "invoices.view" as const,
  },
];

export function DashboardOverview() {
  const { user } = useAuth();
  const { membership } = useMerchant();
  const summaryQuery = useAnalyticsSummary();
  const invoicesQuery = useInvoices({ page: 1, limit: 5 });
  const pastDueQuery = useSubscriptions({ page: 1, limit: 5, status: "PAST_DUE" });
  const summary = summaryQuery.data;
  const firstName = user?.name?.split(/\s+/)[0] ?? "there";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description={`Here is how ${membership?.merchant.name ?? "your business"} is performing today.`}
        actions={
          <PermissionGate capability="subscriptions.manage">
            <Button asChild>
              <Link href="/subscriptions?new=1">
                <Plus />
                New subscription
              </Link>
            </Button>
          </PermissionGate>
        }
      />

      <section aria-labelledby="overview-stats-heading" className="space-y-4">
        <h2 id="overview-stats-heading" className="sr-only">
          Key billing metrics
        </h2>
        {summaryQuery.isPending ? (
          <CardsSkeleton count={4} />
        ) : summaryQuery.isError || !summary ? (
          <div className="rounded-xl border bg-card">
            <ErrorState
              title="Dashboard metrics unavailable"
              message={getErrorMessage(summaryQuery.error)}
              onRetry={() => void summaryQuery.refetch()}
            />
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Monthly recurring revenue"
                value={formatMoney(summary.mrr, summary.currency)}
                hint="From active subscriptions"
                icon={<TrendingUp />}
                tone="accent"
              />
              <StatCard
                label="Active subscriptions"
                value={summary.activeSubscriptions.toLocaleString()}
                hint={`${summary.trialing.toLocaleString()} trialing`}
                icon={<Repeat2 />}
                tone="success"
              />
              <StatCard
                label="Overdue amount"
                value={formatMoney(summary.overdueAmount, summary.currency)}
                hint={
                  summary.pastDue > 0
                    ? `${summary.pastDue.toLocaleString()} past-due subscription${summary.pastDue === 1 ? "" : "s"}`
                    : "Nothing past due"
                }
                icon={<CircleDollarSign />}
                tone={Number(summary.overdueAmount) > 0 ? "danger" : "default"}
              />
              <StatCard
                label="Renewals · next 30 days"
                value={summary.renewalsNext30Days.toLocaleString()}
                hint="Scheduled charges ahead"
                icon={<Clock3 />}
                tone="default"
              />
            </div>

            <Card className="overflow-hidden">
              <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
                <Link
                  href="/subscriptions?status=TRIALING"
                  className="bg-card p-4 transition-colors hover:bg-zinc-50"
                >
                  <p className="text-xs font-medium text-muted-foreground">Trialing</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                    {summary.trialing.toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Will convert when the trial ends
                  </p>
                </Link>
                <Link
                  href="/subscriptions?status=PAST_DUE"
                  className="bg-card p-4 transition-colors hover:bg-zinc-50"
                >
                  <p className="text-xs font-medium text-muted-foreground">Past due</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                    {summary.pastDue.toLocaleString()}
                    {summary.pastDue > 0 ? (
                      <AlertTriangle className="size-4 text-amber-500" />
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Unpaid after the due date
                  </p>
                </Link>
                <div className="bg-card p-4">
                  <p className="text-xs font-medium text-muted-foreground">New this month</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                    {summary.newThisMonth.toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Subscriptions started this month
                  </p>
                </div>
                <div className="bg-card p-4">
                  <p className="text-xs font-medium text-muted-foreground">Canceled this month</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                    {summary.canceledThisMonth.toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Churn during this month
                  </p>
                </div>
              </div>
            </Card>
          </>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3">
            <CardTitle>Recent invoices</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/invoices">
                View all
                <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-2">
            {invoicesQuery.isPending ? (
              <div className="space-y-3 py-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-12 animate-pulse rounded-lg bg-zinc-100" />
                ))}
              </div>
            ) : invoicesQuery.isError ? (
              <ErrorState
                message={getErrorMessage(invoicesQuery.error)}
                onRetry={() => void invoicesQuery.refetch()}
                className="py-8"
              />
            ) : (invoicesQuery.data?.items.length ?? 0) === 0 ? (
              <EmptyState
                icon={<ReceiptText />}
                title="No invoices yet"
                description="Invoices appear when a subscription starts billing or renews."
                className="py-8"
              />
            ) : (
              <div className="divide-y">
                {invoicesQuery.data?.items.map((invoice) => (
                  <Link
                    key={invoice.id}
                    href={`/invoices/${invoice.id}`}
                    className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-zinc-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900">
                        {invoice.number}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {invoice.customer?.name ?? invoice.billToName ?? "Customer"} · due{" "}
                        {formatDate(invoice.dueDate)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-sm font-medium text-zinc-900 tabular-nums">
                        {formatMoney(invoice.total, invoice.currency)}
                      </span>
                      <StatusBadge status={invoice.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3">
            <CardTitle>Past-due subscriptions</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/subscriptions?status=PAST_DUE">
                View all
                <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-2">
            {pastDueQuery.isPending ? (
              <div className="space-y-3 py-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-12 animate-pulse rounded-lg bg-zinc-100" />
                ))}
              </div>
            ) : pastDueQuery.isError ? (
              <ErrorState
                message={getErrorMessage(pastDueQuery.error)}
                onRetry={() => void pastDueQuery.refetch()}
                className="py-8"
              />
            ) : (pastDueQuery.data?.items.length ?? 0) === 0 ? (
              <EmptyState
                icon={<Repeat2 />}
                title="No past-due subscriptions"
                description="Every active subscription is in good standing right now."
                className="py-8"
              />
            ) : (
              <div className="divide-y">
                {pastDueQuery.data?.items.map((subscription) => (
                  <Link
                    key={subscription.id}
                    href={`/subscriptions/${subscription.id}`}
                    className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-zinc-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900">
                        {subscription.customer?.name ?? "Customer"} ·{" "}
                        {subscription.plan?.name ?? "Subscription"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {formatMoney(subscription.amount, subscription.currency)} · period ended{" "}
                        {formatDate(subscription.currentPeriodEnd)}
                      </p>
                    </div>
                    <StatusBadge status={subscription.status} />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick actions</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <PermissionGate
              capability="customers.manage"
              fallback={
                <Link
                  href="/analytics"
                  className="flex items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-zinc-50"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <TrendingUp className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-zinc-900">View analytics</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      MRR, churn and growth trends
                    </span>
                  </span>
                </Link>
              }
            >
              {quickActions.map((action) => (
                <PermissionGate key={action.href} capability={action.capability}>
                  <Link
                    href={action.href}
                    className="flex items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-zinc-50"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <action.icon className="size-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-zinc-900">
                        {action.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                  </Link>
                </PermissionGate>
              ))}
            </PermissionGate>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
