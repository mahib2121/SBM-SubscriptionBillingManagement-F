"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { FormError, FormField } from "@/components/shared/form-field";
import { getErrorMessage } from "@/lib/api/api-error";
import { todayAsDateInput } from "@/lib/format/dates";
import { formatMoney } from "@/lib/format/money";
import { STATUS_LABELS } from "@/lib/constants";
import {
  createSubscriptionSchema,
  type CreateSubscriptionFormValues,
} from "@/modules/subscriptions/schemas/subscriptions.schemas";
import { useCreateSubscription } from "@/modules/subscriptions/hooks/use-subscriptions";
import { useCustomers } from "@/modules/customers/hooks/use-customers";
import { usePlans } from "@/modules/plans/hooks/use-plans";

interface SubscriptionFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SubscriptionFormSheet(props: SubscriptionFormSheetProps) {
  if (!props.open) return null;
  return <SubscriptionFormSheetContent {...props} />;
}

function SubscriptionFormSheetContent({
  open,
  onOpenChange,
}: SubscriptionFormSheetProps) {
  const router = useRouter();
  const createMutation = useCreateSubscription();
  const customersQuery = useCustomers({ page: 1, limit: 100 });
  const plansQuery = usePlans({ page: 1, limit: 100, status: "ACTIVE" });
  const [formError, setFormError] = useState<string | null>(null);
  const pending = createMutation.isPending;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateSubscriptionFormValues>({
    resolver: zodResolver(createSubscriptionSchema),
    defaultValues: {
      customerId: "",
      planId: "",
      startDate: todayAsDateInput(),
      skipTrial: false,
    },
  });

  const customers = customersQuery.data?.items ?? [];
  const plans = plansQuery.data?.items ?? [];
  const selectedPlanId = useWatch({ control, name: "planId" });
  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId);
  const skipTrial = useWatch({ control, name: "skipTrial" });

  async function onSubmit(values: CreateSubscriptionFormValues) {
    setFormError(null);
    try {
      const created = await createMutation.mutateAsync({
        customerId: values.customerId.trim(),
        planId: values.planId.trim(),
        startDate: values.startDate,
        skipTrial: values.skipTrial,
      });
      onOpenChange(false);
      router.push(`/subscriptions/${created.id}`);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <Sheet open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <SheetContent className="max-w-xl">
        <SheetHeader>
          <SheetTitle>New subscription</SheetTitle>
          <SheetDescription>
            Put a customer on a plan. Billing periods and trial dates are calculated by
            the billing service.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col" noValidate>
          <SheetBody className="space-y-5">
            <FormError message={formError} />

            <FormField
              label="Customer"
              htmlFor="subscription-customer"
              error={errors.customerId?.message}
              required
            >
              <Controller
                control={control}
                name="customerId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="subscription-customer"
                      aria-invalid={Boolean(errors.customerId)}
                      disabled={
                        customersQuery.isPending ||
                        (customersQuery.isError && customers.length === 0)
                      }
                    >
                      <SelectValue
                        placeholder={
                          customersQuery.isPending
                            ? "Loading customers…"
                            : customersQuery.isError && customers.length === 0
                              ? "Customers unavailable"
                              : "Select a customer"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name} · {customer.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {customersQuery.isError ? (
                <p className="text-xs text-destructive" role="alert">
                  Could not load customers.{" "}
                  <button
                    type="button"
                    onClick={() => void customersQuery.refetch()}
                    className="font-medium underline underline-offset-2 outline-none hover:text-destructive/80 focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    Try again
                  </button>
                </p>
              ) : customers.length === 0 && !customersQuery.isPending ? (
                <p className="text-xs text-muted-foreground">
                  No customers found.{" "}
                  <Link href="/customers?new=1" className="font-medium text-primary hover:underline">
                    Add a customer first
                  </Link>
                  .
                </p>
              ) : null}
            </FormField>

            <FormField
              label="Plan"
              htmlFor="subscription-plan"
              error={errors.planId?.message}
              required
            >
              <Controller
                control={control}
                name="planId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="subscription-plan"
                      aria-invalid={Boolean(errors.planId)}
                      disabled={
                        plansQuery.isPending || (plansQuery.isError && plans.length === 0)
                      }
                    >
                      <SelectValue
                        placeholder={
                          plansQuery.isPending
                            ? "Loading plans…"
                            : plansQuery.isError && plans.length === 0
                              ? "Plans unavailable"
                              : "Select a plan"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {plans.map((plan) => (
                        <SelectItem key={plan.id} value={plan.id}>
                          {plan.name} · {formatMoney(plan.amount, plan.currency)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {plansQuery.isError ? (
                <p className="text-xs text-destructive" role="alert">
                  Could not load plans.{" "}
                  <button
                    type="button"
                    onClick={() => void plansQuery.refetch()}
                    className="font-medium underline underline-offset-2 outline-none hover:text-destructive/80 focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    Try again
                  </button>
                </p>
              ) : plans.length === 0 && !plansQuery.isPending ? (
                <p className="text-xs text-muted-foreground">
                  No active plans found.{" "}
                  <Link href="/plans?new=1" className="font-medium text-primary hover:underline">
                    Create a plan first
                  </Link>
                  .
                </p>
              ) : null}
            </FormField>

            {selectedPlan ? (
              <div className="rounded-lg border bg-zinc-50 px-4 py-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Recurring price</span>
                  <span className="font-medium text-zinc-900">
                    {formatMoney(selectedPlan.amount, selectedPlan.currency)} /{" "}
                    {selectedPlan.intervalCount > 1 ? `${selectedPlan.intervalCount} ` : ""}
                    {(STATUS_LABELS[selectedPlan.interval] ?? selectedPlan.interval).toLowerCase()}
                    {selectedPlan.intervalCount > 1 ? "s" : ""}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Trial</span>
                  <span className="font-medium text-zinc-900">
                    {selectedPlan.trialDays > 0 ? `${selectedPlan.trialDays} days` : "No trial"}
                  </span>
                </div>
                {Number(selectedPlan.setupFee) > 0 ? (
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">One-time setup fee</span>
                    <span className="font-medium text-zinc-900">
                      {formatMoney(selectedPlan.setupFee, selectedPlan.currency)}
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}

            <FormField
              label="Start date"
              htmlFor="subscription-start"
              error={errors.startDate?.message}
              required
            >
              <Input
                id="subscription-start"
                type="date"
                aria-invalid={Boolean(errors.startDate)}
                {...register("startDate")}
              />
            </FormField>

            {selectedPlan && selectedPlan.trialDays > 0 ? (
              <Controller
                control={control}
                name="skipTrial"
                render={({ field }) => (
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5">
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                      className="mt-0.5"
                    />
                    <span>
                      <span className="block text-sm font-medium text-zinc-900">
                        Skip the {selectedPlan.trialDays}-day trial
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                        The subscription starts as active and is billed from the start date.
                      </span>
                    </span>
                  </label>
                )}
              />
            ) : null}

            {selectedPlan && selectedPlan.trialDays > 0 && !skipTrial ? (
              <p className="text-xs leading-relaxed text-muted-foreground">
                This subscription will start in Trialing. No invoice is generated until
                the trial ends.
              </p>
            ) : null}
          </SheetBody>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              Create subscription
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
