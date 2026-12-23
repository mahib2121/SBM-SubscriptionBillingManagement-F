"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/shared/form-field";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDate } from "@/lib/format/dates";
import { useCancelSubscription } from "@/modules/subscriptions/hooks/use-subscriptions";
import type { Subscription } from "@/modules/subscriptions/types/subscriptions.types";

interface CancelSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscription: Subscription;
}

export function CancelSubscriptionDialog(props: CancelSubscriptionDialogProps) {
  if (!props.open) return null;
  return <CancelSubscriptionDialogContent {...props} />;
}

function CancelSubscriptionDialogContent({
  open,
  onOpenChange,
  subscription,
}: CancelSubscriptionDialogProps) {
  const mutation = useCancelSubscription();
  const [atPeriodEnd, setAtPeriodEnd] = useState(!subscription.cancelAtPeriodEnd);
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    try {
      await mutation.mutateAsync({
        id: subscription.id,
        payload: {
          atPeriodEnd,
          reason: reason.trim() || undefined,
        },
      });
      onOpenChange(false);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !mutation.isPending && onOpenChange(next)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel subscription</DialogTitle>
          <DialogDescription>
            Choose when this subscription should stop. This action is recorded in the
            subscription history.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormError message={formError} />

          <div className="space-y-2.5">
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 has-[:checked]:border-primary has-[:checked]:bg-indigo-50/50">
              <input
                type="radio"
                name="cancel-mode"
                checked={atPeriodEnd}
                onChange={() => setAtPeriodEnd(true)}
                className="mt-1 accent-[var(--primary)]"
              />
              <span>
                <span className="block text-sm font-medium text-zinc-900">
                  Cancel at period end
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  Remains active until {formatDate(subscription.currentPeriodEnd)}. Billing
                  stops when the current period ends.
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 has-[:checked]:border-red-300 has-[:checked]:bg-red-50/50">
              <input
                type="radio"
                name="cancel-mode"
                checked={!atPeriodEnd}
                onChange={() => setAtPeriodEnd(false)}
                className="mt-1 accent-red-600"
              />
              <span>
                <span className="block text-sm font-medium text-zinc-900">
                  Cancel immediately
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  Stops the subscription now. Outstanding invoices remain due and are not
                  automatically voided.
                </span>
              </span>
            </label>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cancel-reason">Reason (optional)</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Why is the customer canceling?"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Keep subscription
            </Button>
            <Button type="submit" variant="destructive" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
              {atPeriodEnd ? "Schedule cancellation" : "Cancel immediately"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
