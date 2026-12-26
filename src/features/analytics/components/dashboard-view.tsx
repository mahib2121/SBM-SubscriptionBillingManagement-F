"use client";

import { PageHeader, useListParams, useSetListParams } from "@/components/shared";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMerchantLocale } from "@/features/merchant/hooks";
import { useSimulationClock } from "@/features/simulation/hooks";
import { formatDate } from "@/lib/format";

import { useAnalyticsSummary, useBillingCurrencies } from "../hooks";
import { ChurnChart } from "./churn-chart";
import { KpiCards } from "./kpi-cards";
import { MrrChart } from "./mrr-chart";
import { RenewalsTable } from "./renewals-table";

function CurrencyPicker({ value, options }: { value: string; options: string[] }) {
  const setParams = useSetListParams();
  return (
    <Select value={value} onValueChange={(v) => setParams({ currency: v })}>
      <SelectTrigger className="w-28" aria-label="Currency">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((c) => (
          <SelectItem key={c} value={c}>
            {c}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function DashboardView() {
  const params = useListParams(["currency"]);
  const locale = useMerchantLocale();
  const currencies = useBillingCurrencies();

  const options = Array.from(new Set([locale.currency.toUpperCase(), ...(currencies.data ?? [])])).sort();
  const picked = params.currency?.toUpperCase();
  // Only send `currency` when the user picked one; the API defaults to the merchant's currency.
  const currency = picked && options.includes(picked) ? picked : undefined;

  const summary = useAnalyticsSummary(currency);
  const asOf = summary.data?.asOf;
  // Same check as TopBar: only say "simulated" when the sandbox clock is actually set.
  const clock = useSimulationClock();

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Dashboard"
        description={
          asOf ? (
            <>
              As of {formatDate(asOf, locale.timezone)}
              {clock.data?.isSimulated && <span className="text-warning">, simulated</span>}
            </>
          ) : (
            "Revenue, subscriptions and renewals at a glance."
          )
        }
        actions={
          options.length > 1 ? (
            <CurrencyPicker value={currency ?? summary.data?.currency ?? locale.currency.toUpperCase()} options={options} />
          ) : undefined
        }
      />
      <KpiCards
        summary={summary.data}
        isLoading={summary.isLoading}
        error={summary.error}
        onRetry={() => summary.refetch()}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <MrrChart currency={currency} />
        <ChurnChart currency={currency} />
      </div>
      <RenewalsTable />
    </div>
  );
}
