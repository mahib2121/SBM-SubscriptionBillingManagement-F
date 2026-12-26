"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Money } from "@/components/shared";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { useChurnSeries } from "../hooks";
import type { ChurnMonth } from "../types";
import { ChartCard, ChartTooltipBox } from "./chart-card";
import { AXIS_TICK, GRID_STROKE, SERIES_COLOR, compactTick, monthLabel } from "./chart-utils";

interface Point extends ChurnMonth {
  label: string;
}

/** "33.33" → "33.33%", null → "–" (no subscriptions at the start of the month). */
function rateText(rate: string | null): string {
  return rate === null || rate === undefined ? "–" : `${rate}%`;
}

export function ChurnChart({ currency }: { currency?: string }) {
  const q = useChurnSeries({ months: 12, currency });
  const series = q.data;
  const points: Point[] = (series?.months ?? []).map((m) => ({ ...m, label: monthLabel(m.month) }));
  const cur = series?.currency ?? currency;

  return (
    <ChartCard
      title="Churn"
      description="Subscriptions churned each month"
      isLoading={q.isLoading}
      error={q.error}
      onRetry={() => q.refetch()}
      isEmpty={points.length === 0}
      emptyDescription="Churn appears once subscriptions have been running for a month."
      chart={
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }} barCategoryGap="20%">
            <CartesianGrid vertical={false} stroke={GRID_STROKE} />
            <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} minTickGap={8} />
            <YAxis
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              width={36}
              allowDecimals={false}
              tickFormatter={compactTick}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)" }}
              content={({ active, payload }) => {
                const p = payload?.[0]?.payload as Point | undefined;
                if (!active || !p) return null;
                return (
                  <ChartTooltipBox
                    title={monthLabel(p.month, true)}
                    rows={[
                      { label: "Churned", value: p.churned },
                      { label: "Churn rate", value: rateText(p.churnRate) },
                      { label: "Cancellations", value: p.cancellations },
                      { label: "Starting", value: p.startingSubscriptions },
                      { label: "Churned MRR", value: <Money amount={p.churnedMrr} currency={cur} /> },
                    ]}
                  />
                );
              }}
            />
            <Bar
              dataKey="churned"
              name="Churned"
              fill={SERIES_COLOR}
              maxBarSize={24}
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      }
      table={
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead className="text-right">Churned</TableHead>
              <TableHead className="text-right">Rate</TableHead>
              <TableHead className="text-right">Churned MRR</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {points.map((p) => (
              <TableRow key={p.month}>
                <TableCell>{monthLabel(p.month, true)}</TableCell>
                <TableCell className="tabular text-right">{p.churned}</TableCell>
                <TableCell className="tabular text-right">{rateText(p.churnRate)}</TableCell>
                <TableCell className="text-right">
                  <Money amount={p.churnedMrr} currency={cur} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    />
  );
}
