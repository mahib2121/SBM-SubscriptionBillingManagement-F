"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { FormError, FormField } from "@/components/shared/form-field";
import { getErrorMessage } from "@/lib/api/api-error";
import { MANUAL_PAYMENT_METHODS, STATUS_LABELS } from "@/lib/constants";
import {
  formatMoney,
  moneyToMinorUnits,
  remainingAmount,
} from "@/lib/format/money";
import {
  recordPaymentSchema,
  type RecordPaymentFormValues,
} from "@/modules/payments/schemas/payments.schemas";
import { useRecordPayment } from "@/modules/payments/hooks/use-payments";
import { useInvoices } from "@/modules/invoices/hooks/use-invoices";
import type { Invoice } from "@/modules/invoices/types/invoices.types";

export interface PaymentTargetInvoice {
  id: string;
  number: string;
  currency: string;
  total: string;
  amountPaid: string;
  status: string;
}

interface RecordPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When omitted, the user picks an unpaid invoice inside the dialog. */
  invoice?: PaymentTargetInvoice | null;
}

const PAYABLE_STATUSES = new Set(["OPEN", "PARTIALLY_PAID", "OVERDUE"]);

function createKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function emptyValues(): RecordPaymentFormValues {
  return {
    amount: "",
    method: "BANK_TRANSFER",
    reference: "",
    note: "",
    paidAt: "",
  };
}

export function RecordPaymentDialog(props: RecordPaymentDialogProps) {
  if (!props.open) return null;
  return <RecordPaymentDialogContent {...props} />;
}

function RecordPaymentDialogContent({
  open,
  onOpenChange,
  invoice,
}: RecordPaymentDialogProps) {
  const mutation = useRecordPayment();
  const invoicesQuery = useInvoices({ page: 1, limit: 100 });
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState(createKey);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<RecordPaymentFormValues>({
    resolver: zodResolver(recordPaymentSchema),
    defaultValues: invoice
      ? {
          ...emptyValues(),
          amount: remainingAmount(invoice.total, invoice.amountPaid),
        }
      : emptyValues(),
  });

  const payableInvoices = useMemo(
    () =>
      (invoicesQuery.data?.items ?? []).filter(
        (item: Invoice) =>
          PAYABLE_STATUSES.has(item.status) &&
          moneyToMinorUnits(remainingAmount(item.total, item.amountPaid)) > 0,
      ),
    [invoicesQuery.data],
  );

  const target: PaymentTargetInvoice | null =
    invoice ??
    payableInvoices.find((item) => item.id === selectedInvoiceId) ?? null;

  function handleInvoiceChange(id: string) {
    setSelectedInvoiceId(id);
    const next = payableInvoices.find((item) => item.id === id);
    if (next) {
      setValue("amount", remainingAmount(next.total, next.amountPaid), {
        shouldValidate: false,
      });
    }
  }

  async function onSubmit(values: RecordPaymentFormValues) {
    setFormError(null);
    if (!target) {
      setFormError("Select an invoice to record a payment against.");
      return;
    }

    const balance = remainingAmount(target.total, target.amountPaid);
    try {
      if (moneyToMinorUnits(values.amount) > moneyToMinorUnits(balance)) {
        setError("amount", {
          message: `Amount cannot exceed the remaining balance of ${formatMoney(balance, target.currency)}.`,
        });
        return;
      }
    } catch {
      setError("amount", { message: "Enter a valid amount." });
      return;
    }

    try {
      await mutation.mutateAsync({
        invoiceId: target.id,
        idempotencyKey,
        payload: {
          amount: Number(values.amount),
          method: values.method,
          reference: values.reference?.trim() || undefined,
          note: values.note?.trim() || undefined,
          paidAt: values.paidAt
            ? new Date(`${values.paidAt}T12:00:00.000Z`).toISOString()
            : undefined,
        },
      });
      setIdempotencyKey(createKey());
      onOpenChange(false);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  const pending = mutation.isPending;
  const currency = target?.currency ?? "BDT";
  const balance = target ? remainingAmount(target.total, target.amountPaid) : null;

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Record a payment</DialogTitle>
          <DialogDescription>
            Record a bank transfer, cash or cheque payment received outside the payment
            gateway. The invoice balance updates automatically.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormError message={formError} />

          {invoice ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border bg-zinc-50 px-4 py-3 text-sm">
              <div>
                <p className="font-medium text-zinc-900">Invoice {target?.number}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Balance due {balance !== null ? formatMoney(balance, currency) : "—"}
                </p>
              </div>
              {target ? <span className="text-xs text-muted-foreground">{STATUS_LABELS[target.status] ?? target.status}</span> : null}
            </div>
          ) : (
            <div className="space-y-2">
              <FormField
                label="Invoice"
                htmlFor="payment-invoice"
                hint={
                  invoicesQuery.isPending
                    ? "Loading open invoices…"
                    : invoicesQuery.isError
                      ? getErrorMessage(invoicesQuery.error)
                      : payableInvoices.length === 0
                        ? "There are no open invoices with an outstanding balance."
                        : "Only invoices with an outstanding balance are listed."
                }
                required
              >
                <NativeSelect
                  id="payment-invoice"
                  value={selectedInvoiceId}
                  onChange={(event) => handleInvoiceChange(event.target.value)}
                  disabled={invoicesQuery.isPending || invoicesQuery.isError}
                >
                  <option value="">
                    {invoicesQuery.isError ? "Invoices unavailable" : "Select an invoice"}
                  </option>
                  {payableInvoices.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.number} · {item.customer?.name ?? item.billToName ?? "Customer"} ·{" "}
                      {formatMoney(remainingAmount(item.total, item.amountPaid), item.currency)} due
                    </option>
                  ))}
                </NativeSelect>
              </FormField>
              {invoicesQuery.isError ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void invoicesQuery.refetch()}
                  loading={invoicesQuery.isFetching}
                >
                  Reload invoices
                </Button>
              ) : null}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label={`Amount (${currency})`}
              htmlFor="payment-amount"
              error={errors.amount?.message}
              hint={balance !== null ? `Up to ${formatMoney(balance, currency)}` : "Full or partial payment"}
              required
            >
              <Input
                id="payment-amount"
                inputMode="decimal"
                placeholder="0.00"
                aria-invalid={Boolean(errors.amount)}
                {...register("amount")}
              />
            </FormField>

            <FormField
              label="Payment method"
              htmlFor="payment-method"
              error={errors.method?.message}
              required
            >
              <NativeSelect id="payment-method" {...register("method")}>
                {MANUAL_PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {STATUS_LABELS[method] ?? method}
                  </option>
                ))}
              </NativeSelect>
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Reference"
              htmlFor="payment-reference"
              error={errors.reference?.message}
              hint="Bank slip, cheque number or receipt no."
            >
              <Input
                id="payment-reference"
                placeholder="Optional"
                {...register("reference")}
              />
            </FormField>

            <FormField
              label="Payment date"
              htmlFor="payment-paid-at"
              error={errors.paidAt?.message}
              hint="Leave blank to use the current time."
            >
              <Input id="payment-paid-at" type="date" {...register("paidAt")} />
            </FormField>
          </div>

          <FormField label="Note" htmlFor="payment-note" error={errors.note?.message}>
            <Textarea
              id="payment-note"
              rows={3}
              placeholder="Optional internal note about this payment"
              {...register("note")}
            />
          </FormField>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending || !target}>
              {pending ? <Loader2 className="animate-spin" /> : null}
              Record payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
