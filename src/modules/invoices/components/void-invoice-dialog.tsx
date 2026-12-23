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
import { useVoidInvoice } from "@/modules/invoices/hooks/use-invoices";
import type { Invoice } from "@/modules/invoices/types/invoices.types";

interface VoidInvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice;
}

export function VoidInvoiceDialog(props: VoidInvoiceDialogProps) {
  if (!props.open) return null;
  return <VoidInvoiceDialogContent {...props} />;
}

function VoidInvoiceDialogContent({
  open,
  onOpenChange,
  invoice,
}: VoidInvoiceDialogProps) {
  const mutation = useVoidInvoice();
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    try {
      await mutation.mutateAsync({
        id: invoice.id,
        payload: { reason: reason.trim() || undefined },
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
          <DialogTitle>Void invoice {invoice.number}</DialogTitle>
          <DialogDescription>
            Voiding cancels this invoice permanently. It will no longer be due or payable,
            and the customer pay link stops working. This cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormError message={formError} />
          <div className="space-y-1.5">
            <Label htmlFor="void-reason">Reason (optional)</Label>
            <Textarea
              id="void-reason"
              rows={3}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="e.g. Issued by mistake or subscription was canceled before billing"
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Keep invoice
            </Button>
            <Button type="submit" variant="destructive" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
              Void invoice
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
