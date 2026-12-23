"use client";

import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  CircleDollarSign,
  Clock3,
  RefreshCcw,
  Repeat2,
  TrendingDown,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { CardsSkeleton } from "@/components/shared/loading-state";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatMoney } from "@/lib/format/money";
import { formatDate } from "@/lib/format/dates";
import {
  useAnalyticsSummary,
  useChurnTrend,
  useMrrTrend,
} from "@/modules/analytics/hooks/use-analytics";

function ChartLoading() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export function AnalyticsPageContent() {
  const summaryQuery = useAnalyticsSummary();
  const mrrQuery = useMrrTrend();
  const churnQuery = useChurnTrend();
  const summary = summaryQuery.data;

  const mrrData = (mrrQuery.data ?? []).map((point) => ({
    label: point.label,
    mrr: Number(point.mrr),
    currency: point.currency ?? summary?.currency ?? "BDT",
  }));

  const churnData = (churnQuery.data ?? []).map((point) => ({
    label: point.label,
    canceled: point.canceled,
    churnRate: Number(point.churnRate),
  }));
  const mrrCurrency = mrrData[0]?.currency ?? summary?.currency ?? "BDT";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Recurring revenue, subscriber movement and churn at a glance."
      />

      <section aria-labelledby="revenue-summary-heading" className="space-y-4">
        <div>
          <h2 id="revenue-summary-heading" className="text-sm font-semibold text-zinc-900">
            Revenue snapshot
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Calculated by the billing service from live subscriptions, invoices and payments.
          </p>
        </div>

        {summaryQuery.isPending ? (
          <CardsSkeleton count={8} />
        ) : summaryQuery.isError || !summary ? (
          <div className="rounded-xl border bg-card">
            <ErrorState
              title="Analytics summary unavailable"
              message={getErrorMessage(summaryQuery.error)}
              onRetry={() => void summaryQuery.refetch()}
            />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Monthly recurring revenue"
              value={formatMoney(summary.mrr, summary.currency)}
              hint="Active subscriptions only"
              icon={<TrendingUp />}
              tone="accent"
            />
            <StatCard
              label="Active subscriptions"
              value={summary.activeSubscriptions.toLocaleString()}
              hint={`${summary.trialing.toLocaleString()} currently trialing`}
              icon={<Repeat2 />}
              tone="success"
            />
            <StatCard
              label="Overdue amount"
              value={formatMoney(summary.overdueAmount, summary.currency)}
              hint={
                summary.pastDue > 0
                  ? `${summary.pastDue.toLocaleString()} past-due subscription${summary.pastDue === 1 ? "" : "s"}`
                  : "No past-due subscriptions"
              }
              icon={<CircleDollarSign />}
              tone={Number(summary.overdueAmount) > 0 ? "danger" : "default"}
            />
            <StatCard
              label="Renewals · next 30 days"
              value={summary.renewalsNext30Days.toLocaleString()}
              hint="Upcoming subscription charges"
              icon={<Clock3 />}
              tone="default"
            />
            <StatCard
              label="Trialing"
              value={summary.trialing.toLocaleString()}
              hint="Trials that have not converted yet"
              icon={<RefreshCcw />}
              tone="default"
            />
            <StatCard
              label="Past due"
              value={summary.pastDue.toLocaleString()}
              hint={
                summary.pastDue > 0 ? (
                  <Link href="/subscriptions?status=PAST_DUE" className="font-medium text-primary hover:underline">
                    Review past-due subscriptions →
                  </Link>
                ) : (
                  "All subscriptions are in good standing"
                )
              }
              icon={<AlertTriangle />}
              tone={summary.pastDue > 0 ? "warning" : "default"}
            />
            <StatCard
              label="New this month"
              value={summary.newThisMonth.toLocaleString()}
              hint="Subscriptions started this calendar month"
              icon={<UserPlus />}
              tone="success"
            />
            <StatCard
              label="Canceled this month"
              value={summary.canceledThisMonth.toLocaleString()}
              hint="Subscriptions canceled this calendar month"
              icon={<TrendingDown />}
              tone={summary.canceledThisMonth > 0 ? "warning" : "default"}
            />
          </div>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>MRR trend</CardTitle>
            <p className="text-xs text-muted-foreground">
              Monthly recurring revenue over time.
            </p>
          </CardHeader>
          <CardContent className="pt-4">
            {mrrQuery.isPending ? (
              <ChartLoading />
            ) : mrrQuery.isError ? (
              <ErrorState
                title="MRR trend unavailable"
                message={getErrorMessage(mrrQuery.error)}
                onRetry={() => void mrrQuery.refetch()}
                className="py-8"
              />
            ) : mrrData.length === 0 ? (
              <EmptyState
                icon={<BarChart3 />}
                title="No MRR history yet"
                description="The trend appears once there is enough subscription history to chart."
                className="py-10"
              />
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mrrData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="mrrFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "#71717a" }}
                      tickMargin={8}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={72}
                      tick={{ fontSize: 12, fill: "#71717a" }}
                      tickFormatter={(value) =>
                        formatMoney(Number(value), mrrCurrency, {
                          compact: true,
                        })
                      }
                    />
                    <Tooltip
                      formatter={(value) => [
                        formatMoney(Number(value), mrrCurrency),
                        "MRR",
                      ]}
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #e4e4e7",
                        fontSize: 12,
                        boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="mrr"
                      stroke="#4f46e5"
                      strokeWidth={2}
                      fill="url(#mrrFill)"
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Churn</CardTitle>
            <p className="text-xs text-muted-foreground">
              Canceled subscriptions and churn rate by period.
            </p>
          </CardHeader>
          <CardContent className="pt-4">
            {churnQuery.isPending ? (
              <ChartLoading />
            ) : churnQuery.isError ? (
              <ErrorState
                title="Churn data unavailable"
                message={getErrorMessage(churnQuery.error)}
                onRetry={() => void churnQuery.refetch()}
                className="py-8"
              />
            ) : churnData.length === 0 ? (
              <EmptyState
                icon={<BarChart3 />}
                title="No churn data yet"
                description="Churn appears once subscriptions have been canceled over one or more periods."
                className="py-10"
              />
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={churnData} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "#71717a" }}
                      tickMargin={8}
                    />
                    <YAxis
                      yAxisId="canceled"
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      width={32}
                      tick={{ fontSize: 12, fill: "#71717a" }}
                    />
                    <YAxis
                      yAxisId="rate"
                      orientation="right"
                      tickLine={false}
                      axisLine={false}
                      width={40}
                      tick={{ fontSize: 12, fill: "#71717a" }}
                      tickFormatter={(value) => `${Number(value).toFixed(0)}%`}
                    />
                    <Tooltip
                      formatter={(value, name) =>
                        name === "canceled"
                          ? [String(value), "Canceled subscriptions"]
                          : [`${Number(value).toFixed(2)}%`, "Churn rate"]
                      }
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #e4e4e7",
                        fontSize: 12,
                        boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                      }}
                    />
                    <Bar
                      yAxisId="canceled"
                      dataKey="canceled"
                      fill="#f59e0b"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={36}
                    />
                    <Line
                      yAxisId="rate"
                      type="monotone"
                      dataKey="churnRate"
                      stroke="#4f46e5"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      activeDot={{ r: 4 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {summary ? (
        <p className="text-xs text-muted-foreground">
          Snapshot generated from live data. Currency: {summary.currency}.
          {summaryQuery.dataUpdatedAt
            ? ` Last refreshed ${formatDate(new Date(summaryQuery.dataUpdatedAt))}.`
            : ""}
        </p>
      ) : null}
    </div>
  );
}
