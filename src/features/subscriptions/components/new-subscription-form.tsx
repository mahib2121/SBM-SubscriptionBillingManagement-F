"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { fromZonedTime } from "date-fns-tz";
import { Info, Layers, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Money } from "@/components/shared/money";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGate } from "@/components/shared/role-gate";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useMerchant, useMerchantLocale } from "@/features/merchant/hooks";
import { applyFieldErrors, getApiError, toastApiError } from "@/lib/errors";
import { formatInterval, formatIntervalShort, toDateOnly } from "@/lib/format";

import { SUBSCRIPTION_WRITE_ROLES, useActivePlans, useCreateSubscription } from "../hooks";
import { addDaysDateOnly, addIntervalDateOnly, estimateFirstInvoice, formatDateOnly, planOptionLabel } from "../format";
import { newSubscriptionSchema, type NewSubscriptionValues } from "../schemas";
import type { CreateSubscriptionInput, PlanOption } from "../types";
import { CustomerCombobox } from "./customer-combobox";

const FIELDS = ["customerId", "planId", "startDate", "skipTrial"] as const;

export function NewSubscriptionForm() {
  return (
    <div className="grid gap-6">
      <PageHeader
        title="New subscription"
        description="Put a customer on a plan. Price terms are copied from the plan."
        breadcrumb={[{ label: "Subscriptions", href: "/subscriptions" }, { label: "New" }]}
      />
      <RoleGate
        allow={SUBSCRIPTION_WRITE_ROLES}
        fallback={
          <Card>
            <ErrorState title="Not allowed" description="Your role cannot create subscriptions." />
          </Card>
        }
      >
        <NewSubscriptionFormInner />
      </RoleGate>
    </div>
  );
}

function NewSubscriptionFormInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { timezone } = useMerchantLocale();
  const today = toDateOnly(new Date(), timezone);
  const plans = useActivePlans();
  const create = useCreateSubscription();

  const form = useForm<NewSubscriptionValues>({
    resolver: zodResolver(newSubscriptionSchema),
    defaultValues: { customerId: sp.get("customerId") ?? "", planId: "", startDate: today, skipTrial: false },
  });

  const [planId, startDate, skipTrial] = useWatch({ control: form.control, name: ["planId", "startDate", "skipTrial"] });
  const plan = plans.data?.find((p) => p.id === planId);
  const hasTrial = !!plan && plan.trialDays > 0;

  const submit = form.handleSubmit(async (values) => {
    const body: CreateSubscriptionInput = { customerId: values.customerId, planId: values.planId };
    if (hasTrial) body.skipTrial = values.skipTrial;
    // Today → leave it out so the API uses "now" (the simulation clock in sandbox merchants).
    if (values.startDate !== today) {
      body.startDate = fromZonedTime(`${values.startDate}T00:00:00`, timezone).toISOString();
    }
    try {
      const sub = await create.mutateAsync(body);
      toast.success("Subscription created");
      router.push(`/subscriptions/${sub.id}`);
    } catch (err) {
      const { code } = getApiError(err);
      if (code === "CUSTOMER_NOT_FOUND") {
        form.setError("customerId", { type: "server", message: "This customer no longer exists. Pick another." });
        return;
      }
      if (code === "PLAN_NOT_FOUND" || code === "PLAN_INACTIVE") {
        form.setError("planId", { type: "server", message: "This plan is no longer available. Pick another." });
        plans.refetch();
        return;
      }
      if (!applyFieldErrors(err, form.setError, FIELDS)) toastApiError(err);
    }
  });

  const submitting = form.formState.isSubmitting;

  return (
    <Card className="max-w-2xl">
      <CardContent>
        <Form {...form}>
          <form onSubmit={submit} className="grid gap-5" noValidate>
            <FormField
              control={form.control}
              name="customerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Customer</FormLabel>
                  <FormControl>
                    <CustomerCombobox
                      value={field.value || undefined}
                      onChange={(id) => {
                        field.onChange(id ?? "");
                        if (id) form.clearErrors("customerId");
                      }}
                      allowCreate
                      disabled={submitting}
                    />
                  </FormControl>
                  <FormDescription>Search by name, email or company, or add a new customer.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="planId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Plan</FormLabel>
                  {plans.isLoading ? (
                    <Skeleton className="h-9 w-full" />
                  ) : plans.error ? (
                    <div className="rounded-md border">
                      <ErrorState title="Could not load plans" error={plans.error} onRetry={() => plans.refetch()} className="py-6" />
                    </div>
                  ) : plans.data && plans.data.length === 0 ? (
                    <div className="rounded-md border">
                      <EmptyState
                        icon={Layers}
                        title="No active plans"
                        description="Create a plan before subscribing a customer."
                        className="py-6"
                        action={
                          <Button asChild size="sm" variant="outline">
                            <Link href="/plans">Go to plans</Link>
                          </Button>
                        }
                      />
                    </div>
                  ) : (
                    <Select
                      value={field.value}
                      onValueChange={(v) => {
                        field.onChange(v);
                        form.setValue("skipTrial", false);
                      }}
                      disabled={submitting}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a plan" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {plans.data?.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {planOptionLabel(p)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  {plan && <PlanFacts plan={plan} />}
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} disabled={submitting} />
                    </FormControl>
                    <FormDescription>In the business timezone ({timezone}).</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {hasTrial && (
                <FormField
                  control={form.control}
                  name="skipTrial"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Skip trial</FormLabel>
                      <div className="flex h-9 items-center gap-3">
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} disabled={submitting} />
                        </FormControl>
                        <span className="text-sm text-muted-foreground">
                          {field.value ? "Bill from the start" : `${plan.trialDays}-day trial first`}
                        </span>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            {plan && <SummaryBox plan={plan} startDate={startDate} skipTrial={skipTrial} isToday={startDate === today} />}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || !plans.data?.length}>
                {submitting && <Loader2 className="animate-spin" />}
                Create subscription
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

function PlanFacts({ plan }: { plan: PlanOption }) {
  return (
    <p className="text-xs text-muted-foreground">
      {plan.product?.name && <>{plan.product.name} · </>}
      <Money amount={plan.amount} currency={plan.currency} /> {formatIntervalShort(plan.intervalCount, plan.interval)}
      {" · "}
      {plan.trialDays > 0 ? `${plan.trialDays}-day trial` : "No trial"}
      {plan.setupFee && plan.setupFee !== "0.00" && (
        <>
          {" · Setup fee "}
          <Money amount={plan.setupFee} currency={plan.currency} />
        </>
      )}
    </p>
  );
}

/** Plan 5.3: explains what will happen before submit. Dates are calendar dates in the merchant timezone. */
function SummaryBox({
  plan,
  startDate,
  skipTrial,
  isToday,
}: {
  plan: PlanOption;
  startDate: string;
  skipTrial: boolean;
  isToday: boolean;
}) {
  const merchant = useMerchant();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return null;

  const trial = plan.trialDays > 0 && !skipTrial;
  const startText = isToday ? "today" : `on ${formatDateOnly(startDate)}`;
  const firstBill = trial ? addDaysDateOnly(startDate, plan.trialDays) : startDate;
  const nextRenewal = addIntervalDateOnly(firstBill, plan.interval, plan.intervalCount);
  const hasSetupFee = !!plan.setupFee && plan.setupFee !== "0.00";
  const vatRate = merchant.data?.vatRate;
  const estimate = vatRate ? estimateFirstInvoice(plan.amount, plan.setupFee, vatRate) : null;

  return (
    <div className="grid gap-2 rounded-lg border bg-muted/40 p-4 text-sm" aria-live="polite">
      <p className="flex items-center gap-2 font-medium">
        <Info className="size-4 text-muted-foreground" aria-hidden />
        What happens next
      </p>
      <ul className="grid list-disc gap-1 pl-5 text-muted-foreground">
        {trial ? (
          <>
            <li>
              Starts {startText} as <span className="text-foreground">Trialing</span> with a {plan.trialDays}-day trial.
            </li>
            <li>
              The trial ends and the first invoice is due on{" "}
              <span className="text-foreground">{formatDateOnly(firstBill)}</span>.
            </li>
          </>
        ) : (
          <>
            <li>
              Starts {startText} as <span className="text-foreground">Active</span>, billing from the first day.
            </li>
            <li>
              The first invoice covers {formatDateOnly(startDate)} to {formatDateOnly(nextRenewal)}.
            </li>
          </>
        )}
        <li>
          First invoice: <Money amount={plan.amount} currency={plan.currency} className="text-foreground" />
          {hasSetupFee && (
            <>
              {" "}
              plus a one-time setup fee of <Money amount={plan.setupFee} currency={plan.currency} className="text-foreground" />
            </>
          )}
          {estimate && vatRate !== "0.00" ? (
            <>
              , plus VAT at {vatRate}%: about{" "}
              <Money amount={estimate.total} currency={plan.currency} className="font-medium text-foreground" /> in total.
            </>
          ) : estimate ? (
            <>, no VAT.</>
          ) : (
            <>, plus VAT at the business rate.</>
          )}
        </li>
        <li>
          Then renews {formatInterval(plan.intervalCount, plan.interval)} at{" "}
          <Money amount={plan.amount} currency={plan.currency} className="text-foreground" />
          {trial ? "" : `, next on ${formatDateOnly(nextRenewal)}`}.
        </li>
      </ul>
    </div>
  );
}
