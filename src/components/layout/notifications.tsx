"use client";

import Link from "next/link";
import { AlertCircle, Bell, CircleDollarSign, Clock3 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatMoney } from "@/lib/format/money";
import { useAnalyticsSummary } from "@/modules/analytics/hooks/use-analytics";

export function NotificationsMenu() {
  const {
    data: summary,
    isPending,
    isError,
    error,
    refetch,
  } = useAnalyticsSummary();

  const alerts: Array<{
    href: string;
    title: string;
    detail: string;
    icon: typeof Bell;
    tone: string;
  }> = [];

  if (summary) {
    if (summary.pastDue > 0) {
      alerts.push({
        href: "/subscriptions?status=PAST_DUE",
        title: `${summary.pastDue} subscription${summary.pastDue === 1 ? "" : "s"} past due`,
        detail: "Payment is overdue — review the affected subscriptions.",
        icon: AlertCircle,
        tone: "bg-red-50 text-red-600",
      });
    }
    if (Number(summary.overdueAmount) > 0) {
      alerts.push({
        href: "/invoices?status=OVERDUE",
        title: `${formatMoney(summary.overdueAmount, summary.currency)} overdue`,
        detail: "Outstanding invoices past their due date.",
        icon: CircleDollarSign,
        tone: "bg-amber-50 text-amber-600",
      });
    }
    if (summary.renewalsNext30Days > 0) {
      alerts.push({
        href: "/subscriptions",
        title: `${summary.renewalsNext30Days} renewal${summary.renewalsNext30Days === 1 ? "" : "s"} ahead`,
        detail: "Subscriptions renewing within the next 30 days.",
        icon: Clock3,
        tone: "bg-blue-50 text-blue-600",
      });
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="relative flex size-9 items-center justify-center rounded-lg text-zinc-600 outline-none transition-colors hover:bg-muted hover:text-zinc-950 focus-visible:ring-2 focus-visible:ring-ring/40"
          aria-label={
            alerts.length > 0
              ? `Needs attention, ${alerts.length} alert${alerts.length === 1 ? "" : "s"}`
              : "Needs attention"
          }
        >
          <Bell className="size-4" />
          {alerts.length > 0 ? (
            <span
              className="absolute top-2 right-2.5 size-1.5 rounded-full bg-red-500 ring-2 ring-white"
              aria-hidden="true"
            />
          ) : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Needs attention</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isPending ? (
          <p className="px-2 py-5 text-center text-xs text-muted-foreground">
            Checking live billing data…
          </p>
        ) : isError ? (
          <div className="space-y-2 px-2 py-4 text-center">
            <p className="text-xs leading-relaxed text-muted-foreground">
              {getErrorMessage(error)}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="rounded-md border bg-card px-2.5 py-1 text-xs font-medium text-zinc-800 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              Try again
            </button>
          </div>
        ) : alerts.length === 0 ? (
          <p className="px-2 py-5 text-center text-xs leading-relaxed text-muted-foreground">
            No overdue balances or past-due subscriptions right now.
          </p>
        ) : (
          alerts.map((alert) => {
            const Icon = alert.icon;
            return (
              <DropdownMenuItem key={alert.title} asChild className="items-start gap-3 py-2.5">
                <Link href={alert.href}>
                  <span
                    className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md ${alert.tone}`}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-zinc-900">
                      {alert.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      {alert.detail}
                    </span>
                  </span>
                </Link>
              </DropdownMenuItem>
            );
          })
        )}
        <DropdownMenuSeparator />
        <p className="px-2 py-1.5 text-[11px] text-muted-foreground">
          Alerts are derived from live analytics summary data.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
