"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Money } from "@/components/shared";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { useMrrSeries } from "../hooks";
import type { MrrMonth } from "../types";
import { ChartCard, ChartTooltipBox } from "./chart-card";
import { AXIS_TICK, GRID_STROKE, SERIES_COLOR, compactTick, monthLabel, plotValue } from "./chart-utils";

interface Point extends MrrMonth {
  value: number;
  label: string;
}

export function MrrChart({ currency }: { currency?: string }) {
  const q = useMrrSeries({ months: 12, currency });
  const series = q.data;
  const points: Point[] = (series?.months ?? []).map((m) => ({ ...m, value: plotValue(m.mrr), label: monthLabel(m.month) }));
  const cur = series?.currency ?? currency;
  const latest = points[points.length - 1];

  return (
    <ChartCard
      title="Monthly recurring revenue"
      description={cur ? `Last 12 months, ${cur}` : "Last 12 months"}
      headerRight={
        latest ? (
          <div className="hidden items-center gap-2 sm:flex">
            <span className="size-2 rounded-full bg-primary" aria-hidden />
            <span className="tabular text-sm font-semibold text-foreground">
              <Money amount={latest.mrr} currency={cur} />
            </span>
          </div>
        ) : undefined
      }
      isLoading={q.isLoading}
      error={q.error}
      onRetry={() => q.refetch()}
      isEmpty={points.length === 0}
      emptyDescription="MRR appears once subscriptions are active."
      chart={
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="mrrAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={SERIES_COLOR} stopOpacity={0.22} />
                <stop offset="95%" stopColor={SERIES_COLOR} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={GRID_STROKE} strokeDasharray="3 4" />
            <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} minTickGap={16} dy={6} />
            <YAxis
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={compactTick}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ stroke: SERIES_COLOR, strokeWidth: 1, strokeDasharray: "3 3" }}
              content={({ active, payload }) => {
                const p = payload?.[0]?.payload as Point | undefined;
                if (!active || !p) return null;
                return (
                  <ChartTooltipBox
                    title={monthLabel(p.month, true)}
                    rows={[
                      { label: "MRR", value: <Money amount={p.mrr} currency={cur} /> },
                      { label: "Active subscriptions", value: p.activeSubscriptions.toLocaleString("en-US") },
                    ]}
                  />
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              name="MRR"
              stroke={SERIES_COLOR}
              strokeWidth={2.5}
              fill="url(#mrrAreaFill)"
              strokeLinecap="round"
              strokeLinejoin="round"
              dot={false}
              activeDot={{ r: 5.5, fill: SERIES_COLOR, stroke: "var(--card)", strokeWidth: 2.5 }}
              isAnimationActive
              animationDuration={650}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      }
      table={
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead className="text-right">MRR</TableHead>
              <TableHead className="text-right">Active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {points.map((p) => (
              <TableRow key={p.month} className="border-dashed">
                <TableCell>{monthLabel(p.month, true)}</TableCell>
                <TableCell className="text-right">
                  <Money amount={p.mrr} currency={cur} />
                </TableCell>
                <TableCell className="tabular text-right">{p.activeSubscriptions}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    />
  );
}
