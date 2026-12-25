"use client";

import { ArrowLeftRight, Ban, Pause, Play } from "lucide-react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DateText } from "@/components/shared/date-text";
import { FormDialog } from "@/components/shared/form-dialog";
import { RoleGate } from "@/components/shared/role-gate";
import { Button } from "@/components/ui/button";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/errors";

import {
  ACTIONS_BY_STATUS,
  SUBSCRIPTION_WRITE_ROLES,
  useActivePlans,
  useCancelSubscription,
  useChangePlan,
  usePauseSubscription,
  useResumeSubscription,
} from "../hooks";
import { planOptionLabel } from "../format";
import { cancelSubscriptionSchema, changePlanSchema } from "../schemas";
import type { SubscriptionDetail } from "../types";

/** The buttons allowed for the subscription's status (plan 5.2), for OWNER / ADMIN. */
export function SubscriptionActions({ sub }: { sub: SubscriptionDetail }) {
  const actions = ACTIONS_BY_STATUS[sub.status] ?? [];
  if (actions.length === 0) return null;
  return (
    <RoleGate allow={SUBSCRIPTION_WRITE_ROLES}>
      {actions.includes("resume") && <ResumeButton sub={sub} />}
      {actions.includes("pause") && <PauseButton sub={sub} />}
      {actions.includes("changePlan") && <ChangePlanDialog sub={sub} />}
      {actions.includes("cancel") && <CancelDialog sub={sub} />}
    </RoleGate>
  );
}

function PauseButton({ sub }: { sub: SubscriptionDetail }) {
  const pause = usePauseSubscription(sub.id);
  return (
    <ConfirmDialog
      trigger={
        <Button variant="outline">
          <Pause />
          Pause
        </Button>
      }
      title="Pause this subscription?"
      description="Billing stops until you resume it. Resuming starts a fresh billing period from that day."
      confirmLabel="Pause subscription"
      onConfirm={() => pause.mutateAsync()}
    />
  );
}

function ResumeButton({ sub }: { sub: SubscriptionDetail }) {
  const resume = useResumeSubscription(sub.id);
  return (
    <ConfirmDialog
      trigger={
        <Button>
          <Play />
          Resume
        </Button>
      }
      title="Resume this subscription?"
      description="It becomes Active and a new billing period starts today. The billing day moves to today's date."
      confirmLabel="Resume subscription"
      onConfirm={() => resume.mutateAsync()}
    />
  );
}

function CancelDialog({ sub }: { sub: SubscriptionDetail }) {
  const cancel = useCancelSubscription(sub.id);
  // PAUSED can only be canceled immediately (409 INVALID_SUBSCRIPTION_STATE otherwise);
  // an already scheduled cancel can only be brought forward.
  const immediateOnly = sub.status === "PAUSED" || sub.cancelAtPeriodEnd;

  return (
    <FormDialog
      trigger={
        <Button variant="outline" className="text-destructive hover:text-destructive">
          <Ban />
          Cancel
        </Button>
      }
      title="Cancel subscription"
      description={
        sub.status === "PAUSED"
          ? "A paused subscription can only be canceled immediately."
          : sub.cancelAtPeriodEnd
            ? "A cancel is already scheduled for the end of this period. You can cancel immediately instead."
            : "Choose when the subscription ends."
      }
      schema={cancelSubscriptionSchema}
      defaultValues={{ when: immediateOnly ? "immediately" : "period_end", reason: "" }}
      submitLabel="Cancel subscription"
      cancelLabel="Keep subscription"
      successMessage="Subscription canceled"
      destructive
      onSubmit={(v) =>
        cancel.mutateAsync({ immediately: v.when === "immediately", reason: v.reason.trim() || undefined })
      }
    >
      {(form) => (
        <>
          <FormField
            control={form.control}
            name="when"
            render={({ field }) => (
              <FormItem>
                <FormLabel>When</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-2">
                    <Label
                      htmlFor="cancel-period-end"
                      className="flex items-start gap-3 rounded-md border p-3 font-normal has-[[data-disabled]]:opacity-50"
                    >
                      <RadioGroupItem id="cancel-period-end" value="period_end" disabled={immediateOnly} className="mt-0.5" />
                      <span className="grid gap-0.5">
                        <span className="font-medium">At period end</span>
                        <span className="text-xs text-muted-foreground">
                          Stays {sub.status === "TRIALING" ? "in trial" : "active"} until{" "}
                          <DateText value={sub.currentPeriodEnd} />, then ends. No further invoices.
                        </span>
                      </span>
                    </Label>
                    <Label
                      htmlFor="cancel-immediately"
                      className="flex items-start gap-3 rounded-md border p-3 font-normal"
                    >
                      <RadioGroupItem id="cancel-immediately" value="immediately" className="mt-0.5" />
                      <span className="grid gap-0.5">
                        <span className="font-medium">Immediately</span>
                        <span className="text-xs text-muted-foreground">Ends now. Billing stops right away.</span>
                      </span>
                    </Label>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="reason"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Reason <span className="font-normal text-muted-foreground">(optional)</span>
                </FormLabel>
                <FormControl>
                  <Textarea rows={3} maxLength={500} {...field} />
                </FormControl>
                <FormDescription className="text-right tabular">{field.value.length}/500</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </FormDialog>
  );
}

function ChangePlanDialog({ sub }: { sub: SubscriptionDetail }) {
  const change = useChangePlan(sub.id);
  const plans = useActivePlans();
  // Only the same currency (422 CURRENCY_MISMATCH otherwise), and not the current or pending plan.
  const options = (plans.data ?? []).filter(
    (p) => p.currency === sub.currency && p.id !== sub.planId && p.id !== sub.pendingPlanId,
  );

  return (
    <FormDialog
      trigger={
        <Button variant="outline">
          <ArrowLeftRight />
          Change plan
        </Button>
      }
      title="Change plan"
      description={
        <>
          The new plan applies from the next period
          {sub.nextBillingAt ? (
            <>
              {" "}
              (<DateText value={sub.nextBillingAt} />)
            </>
          ) : null}
          . Only active plans in {sub.currency} are listed.
        </>
      }
      schema={changePlanSchema}
      defaultValues={{ planId: "" }}
      submitLabel="Change plan"
      successMessage="Plan change scheduled"
      onSubmit={(v) => change.mutateAsync(v.planId)}
    >
      {(form) => (
        <FormField
          control={form.control}
          name="planId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>New plan</FormLabel>
              {plans.isLoading ? (
                <Skeleton className="h-9 w-full" />
              ) : plans.error ? (
                <p className="text-sm text-destructive">{getErrorMessage(plans.error)}</p>
              ) : options.length === 0 ? (
                <p className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
                  No other active plans in {sub.currency}. Create one on the Plans page first.
                </p>
              ) : (
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a plan" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {options.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {planOptionLabel(p)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </FormDialog>
  );
}
