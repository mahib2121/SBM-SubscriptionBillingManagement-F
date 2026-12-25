"use client";

import { useState } from "react";
import { AlertTriangle, Banknote } from "lucide-react";

import { FormDialog, Money } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useMerchantLocale } from "@/features/merchant/hooks";
import { EndpointNotAvailableError, useRecordPayment } from "@/features/payments/hooks";
import { recordPaymentSchema, type RecordPaymentFormInput } from "@/features/payments/schemas";
import { humanizeEnum, toDateOnly } from "@/lib/format";
import { MANUAL_PAYMENT_METHODS } from "@/types/api";

import type { Invoice } from "../types";
import { newIdempotencyKey } from "../utils";

export interface RecordPaymentDialogProps {
  invoice: Pick<Invoice, "id" | "number" | "amountDue" | "currency">;
  disabled?: boolean;
}

/**
 * Record a manual payment (plan 5.4). POST /invoices/:id/payments is phase E:
 * when the backend does not have it yet the dialog says so instead of failing silently.
 */
export function RecordPaymentDialog({ invoice, disabled }: RecordPaymentDialogProps) {
  const { timezone } = useMerchantLocale();
  const record = useRecordPayment(invoice.id);
  const [open, setOpen] = useState(false);
  // One key per dialog open, so a double submit never records twice.
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const [today, setToday] = useState(() => toDateOnly(new Date(), timezone));

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setIdempotencyKey(newIdempotencyKey());
      setToday(toDateOnly(new Date(), timezone));
    }
    setOpen(next);
  };

  const schema = recordPaymentSchema(invoice.amountDue, today);
  const defaultValues: RecordPaymentFormInput = {
    amount: invoice.amountDue,
    method: "BANK_TRANSFER",
    reference: "",
    note: "",
    paidAt: today,
  };

  return (
    <>
      <Button variant="outline" onClick={() => handleOpenChange(true)} disabled={disabled}>
        <Banknote />
        Record payment
      </Button>
      <FormDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Record payment"
        description={
          <>
            Record a bank transfer, cash or cheque payment for {invoice.number}. Amount due:{" "}
            <Money amount={invoice.amountDue} currency={invoice.currency} />.
          </>
        }
        schema={schema}
        defaultValues={defaultValues}
        submitLabel="Record payment"
        successMessage="Payment recorded"
        onSubmit={async (values, form) => {
          try {
            await record.mutateAsync({
              idempotencyKey,
              input: {
                amount: values.amount,
                method: values.method,
                reference: values.reference || undefined,
                note: values.note || undefined,
                paidAt: values.paidAt,
              },
            });
            setUnavailable(false);
          } catch (err) {
            if (err instanceof EndpointNotAvailableError) setUnavailable(true);
            if ((err as { code?: string }).code === "OVERPAYMENT") {
              form.setError("amount", { type: "server", message: "Amount is more than what is owed." });
            }
            throw err;
          }
        }}
      >
        {(form) => (
          <>
            {unavailable && (
              <div role="alert" className="flex gap-2 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                <p>
                  Not available on the backend yet. Manual payments can be recorded once the{" "}
                  <code className="text-xs">POST /invoices/:id/payments</code> endpoint ships.
                </p>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount ({invoice.currency})</FormLabel>
                    <FormControl>
                      <Input inputMode="decimal" autoComplete="off" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="method"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Method</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Pick a method" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {MANUAL_PAYMENT_METHODS.map((m) => (
                          <SelectItem key={m} value={m}>
                            {humanizeEnum(m)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="paidAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Paid on</FormLabel>
                    <FormControl>
                      <Input type="date" max={today} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="reference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reference</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. TXN-20270105-001" autoComplete="off" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormDescription>Optional.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}
      </FormDialog>
    </>
  );
}
