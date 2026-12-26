"use client";

import { useState } from "react";
import { CalendarClock, FlaskConical, Loader2, Play, PlugZap, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog, EmptyState, ErrorState } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useMerchant } from "@/features/merchant/hooks";
import { getErrorMessage } from "@/lib/errors";
import { formatDate } from "@/lib/format";

import { isEndpointUnavailable, isSimulationDisabled } from "../api";
import { useAdvanceClock, useResetClock, useRunBilling, useSimulationClock } from "../hooks";
import type { SimulationActionResult } from "../types";

const UNAVAILABLE_TEXT = "Not available on the backend yet. The simulation endpoints have not been released.";
const DISABLED_TEXT =
  "The simulation clock works only for sandbox businesses, so a live business always bills on the real date.";

function Notice({ icon, title, description }: { icon: typeof FlaskConical; title: string; description: string }) {
  return (
    <div className="rounded-lg border bg-card">
      <EmptyState icon={icon} title={title} description={description} />
    </div>
  );
}

function actionError(err: unknown) {
  if (isEndpointUnavailable(err)) toast.error(UNAVAILABLE_TEXT);
  else if (isSimulationDisabled(err)) toast.error(DISABLED_TEXT);
  else toast.error(getErrorMessage(err));
}

interface LastRun {
  label: string;
  result: SimulationActionResult;
}

export function SimulationPanel() {
  const merchantQ = useMerchant();
  const clockQ = useSimulationClock();
  const advance = useAdvanceClock();
  const runBilling = useRunBilling();
  const reset = useResetClock();
  const [custom, setCustom] = useState("");
  const [last, setLast] = useState<LastRun | null>(null);
  const [browserNow] = useState(() => new Date().toISOString());

  const merchant = merchantQ.data;
  const tz = merchant?.timezone;
  const busy = advance.isPending || runBilling.isPending || reset.isPending;

  if (merchantQ.isLoading) return <Skeleton className="h-64 w-full" />;
  if (merchantQ.error) return <ErrorState error={merchantQ.error} onRetry={() => merchantQ.refetch()} />;
  if (!merchant?.isSandbox) {
    return <Notice icon={FlaskConical} title="Simulation is off for this business" description={DISABLED_TEXT} />;
  }
  if (clockQ.isLoading) return <Skeleton className="h-64 w-full" />;
  if (clockQ.error) {
    if (isEndpointUnavailable(clockQ.error)) {
      return <Notice icon={PlugZap} title="Simulation is not available yet" description={UNAVAILABLE_TEXT} />;
    }
    if (isSimulationDisabled(clockQ.error)) {
      return <Notice icon={FlaskConical} title="Simulation is off for this business" description={DISABLED_TEXT} />;
    }
    return (
      <div className="rounded-lg border bg-card">
        <ErrorState title="Could not load the clock" error={clockQ.error} onRetry={() => clockQ.refetch()} />
      </div>
    );
  }

  const clock = clockQ.data;

  const doAdvance = async (days: number, label = `Advanced ${days} ${days === 1 ? "day" : "days"}`) => {
    try {
      const result = await advance.mutateAsync(days);
      setLast({ label, result });
      toast.success(label);
    } catch (err) {
      actionError(err);
    }
  };

  const customDays = Number(custom);
  const customValid = Number.isInteger(customDays) && customDays >= 1 && customDays <= 365;

  const doRunBilling = async () => {
    try {
      const result = await runBilling.mutateAsync();
      setLast({ label: "Billing run", result });
      toast.success("Billing run finished");
    } catch (err) {
      actionError(err);
    }
  };

  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2">
            Simulated clock
            {clock?.isSimulated ? (
              <Badge variant="warning">Ahead of real time</Badge>
            ) : (
              <Badge variant="neutral">Real time</Badge>
            )}
          </CardTitle>
          <CardDescription>
            Move this sandbox business forward in time. Each move runs the billing job, so renewals, invoices and
            overdue changes happen right away.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1 rounded-md border bg-muted/40 p-4">
              <dt className="text-sm text-muted-foreground">Simulated now</dt>
              <dd className="text-xl font-semibold tracking-tight">
                {clock ? formatDate(clock.simulatedNow, tz, true) : "–"}
              </dd>
            </div>
            <div className="grid gap-1 rounded-md border p-4">
              <dt className="text-sm text-muted-foreground">Real time</dt>
              <dd className="text-xl font-semibold tracking-tight text-muted-foreground">
                {formatDate(clock?.realNow ?? browserNow, tz, true)}
              </dd>
            </div>
          </dl>

          <div className="grid gap-3">
            <p className="text-sm font-medium">Advance the clock</p>
            <div className="flex flex-wrap gap-2">
              {[1, 7, 30].map((d) => (
                <Button key={d} variant="outline" disabled={busy} onClick={() => doAdvance(d)}>
                  <CalendarClock />+{d} {d === 1 ? "day" : "days"}
                </Button>
              ))}
            </div>
            <form
              className="flex flex-col gap-2 sm:flex-row sm:items-end"
              onSubmit={(e) => {
                e.preventDefault();
                if (customValid) void doAdvance(customDays).then(() => setCustom(""));
              }}
            >
              <div className="grid gap-1.5">
                <Label htmlFor="sim-days">Custom number of days</Label>
                <Input
                  id="sim-days"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={365}
                  step={1}
                  placeholder="1–365"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  className="w-full sm:w-36"
                  aria-invalid={custom !== "" && !customValid}
                  aria-describedby="sim-days-hint"
                />
              </div>
              <Button type="submit" disabled={busy || !customValid}>
                {advance.isPending && <Loader2 className="animate-spin" />}
                Advance
              </Button>
            </form>
            <p id="sim-days-hint" className={custom !== "" && !customValid ? "text-xs text-danger" : "text-xs text-muted-foreground"}>
              A whole number from 1 to 365.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 border-t pt-4">
            <Button disabled={busy} onClick={doRunBilling}>
              {runBilling.isPending ? <Loader2 className="animate-spin" /> : <Play />}
              Run billing now
            </Button>
            <ConfirmDialog
              trigger={
                <Button variant="outline" disabled={busy}>
                  <RotateCcw />
                  Reset to real time
                </Button>
              }
              title="Reset the clock to real time?"
              description="Invoices and subscription changes made while the clock was ahead stay as they are."
              confirmLabel="Reset clock"
              onConfirm={async () => {
                const result = await reset.mutateAsync();
                setLast({ label: "Clock reset", result });
                toast.success("Clock reset to real time");
              }}
            />
          </div>
        </CardContent>
      </Card>

      {last && <RunResult last={last} tz={tz} />}
    </div>
  );
}

function RunResult({ last, tz }: { last: LastRun; tz?: string }) {
  const { run, clock } = last.result;
  const items = run
    ? [
        { label: "Renewed", value: run.renewed },
        { label: "Trials ended", value: run.trialsEnded },
        { label: "Invoices created", value: run.invoicesCreated },
        { label: "Marked overdue", value: run.overdue },
        { label: "Moved to past due", value: run.pastDue },
      ]
    : [];
  return (
    <Card aria-live="polite">
      <CardHeader>
        <CardTitle>Last run: {last.label}</CardTitle>
        <CardDescription>
          {clock ? `Clock now at ${formatDate(clock.simulatedNow, tz, true)}. ` : ""}
          All lists and the dashboard have been refreshed.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {items.length > 0 ? (
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {items.map((i) => (
              <div key={i.label} className="grid gap-1 rounded-md border p-3">
                <dt className="text-xs text-muted-foreground">{i.label}</dt>
                <dd className="text-lg font-semibold">{i.value.toLocaleString("en-US")}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">The server did not report any billing counts for this action.</p>
        )}
      </CardContent>
    </Card>
  );
}
