"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toastApiError } from "@/lib/errors";

export interface ConfirmDialogReason {
  label?: string;
  placeholder?: string;
  /** Default 500. */
  maxLength?: number;
  required?: boolean;
}

export interface ConfirmDialogProps {
  /** Element that opens the dialog (uncontrolled use). */
  trigger?: React.ReactNode;
  /** Controlled use. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  /** Adds a reason textarea; its value is passed to onConfirm. */
  reason?: ConfirmDialogReason | boolean;
  /**
   * Called on confirm. If it returns a promise the button shows a spinner until it settles.
   * Resolve → dialog closes. Reject → error toasted (toastApiError) and the dialog stays open.
   */
  onConfirm: (reason?: string) => unknown | Promise<unknown>;
  /** Extra content between description and footer. */
  children?: React.ReactNode;
}

export function ConfirmDialog({
  trigger,
  open: openProp,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  reason,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const [pending, setPending] = useState(false);
  const [text, setText] = useState("");

  const reasonCfg: ConfirmDialogReason | null = reason ? (reason === true ? {} : reason) : null;
  const maxLength = reasonCfg?.maxLength ?? 500;
  const reasonMissing = !!reasonCfg?.required && text.trim().length === 0;

  const setOpen = (next: boolean) => {
    if (pending) return;
    if (!next) setText("");
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };

  const handleConfirm = async () => {
    setPending(true);
    try {
      await onConfirm(reasonCfg ? text.trim() || undefined : undefined);
      setPending(false);
      setText("");
      if (openProp === undefined) setOpenState(false);
      onOpenChange?.(false);
    } catch (err) {
      setPending(false);
      toastApiError(err);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        {children}
        {reasonCfg && (
          <div className="grid gap-2">
            <Label htmlFor="confirm-reason">
              {reasonCfg.label ?? "Reason"}
              {!reasonCfg.required && <span className="font-normal text-muted-foreground">(optional)</span>}
            </Label>
            <Textarea
              id="confirm-reason"
              value={text}
              maxLength={maxLength}
              placeholder={reasonCfg.placeholder}
              onChange={(e) => setText(e.target.value)}
              disabled={pending}
            />
            <p className="text-right text-xs text-muted-foreground tabular">
              {text.length}/{maxLength}
            </p>
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{cancelLabel}</AlertDialogCancel>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={handleConfirm}
            disabled={pending || reasonMissing}
          >
            {pending && <Loader2 className="animate-spin" />}
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
