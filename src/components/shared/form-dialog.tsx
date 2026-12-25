"use client";

import { useEffect, useState } from "react";
import { useForm, type DefaultValues, type FieldValues, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { applyFieldErrors, toastApiError } from "@/lib/errors";
import { cn } from "@/lib/utils";

type AnySchema = z.ZodType<FieldValues, FieldValues>;

export interface FormDialogProps<S extends AnySchema> {
  /** Element that opens the dialog (uncontrolled use). */
  trigger?: React.ReactNode;
  /** Controlled use. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  schema: S;
  /** Read each time the dialog opens (the form resets to these). */
  defaultValues: DefaultValues<z.input<S>>;
  /**
   * Submit handler, receives parsed values. Resolve → dialog closes (and `successMessage` is toasted).
   * Reject → API `errors[]` go on fields via applyFieldErrors; anything else is toasted.
   */
  onSubmit: (values: z.output<S>, form: UseFormReturn<z.input<S>, unknown, z.output<S>>) => Promise<unknown>;
  /** Render the fields. Use FormField from "@/components/ui/form" with `form.control`. */
  children: (form: UseFormReturn<z.input<S>, unknown, z.output<S>>) => React.ReactNode;
  submitLabel?: string;
  cancelLabel?: string;
  successMessage?: string;
  /** Wider dialog for long forms. */
  size?: "default" | "lg";
  destructive?: boolean;
}

/** React Hook Form + Zod inside a Dialog, with API field errors mapped onto inputs. */
export function FormDialog<S extends AnySchema>({
  trigger,
  open: openProp,
  onOpenChange,
  title,
  description,
  schema,
  defaultValues,
  onSubmit,
  children,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  successMessage,
  size = "default",
  destructive = false,
}: FormDialogProps<S>) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;

  const form = useForm<z.input<S>, unknown, z.output<S>>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  // Reset to fresh defaults every time the dialog opens (controlled or not).
  useEffect(() => {
    if (open) form.reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const setOpen = (next: boolean) => {
    if (form.formState.isSubmitting) return;
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values, form);
      if (successMessage) toast.success(successMessage);
      if (openProp === undefined) setOpenState(false);
      onOpenChange?.(false);
    } catch (err) {
      if (!applyFieldErrors(err, form.setError)) toastApiError(err);
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className={cn(size === "lg" && "sm:max-w-2xl")}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={submit} className="grid gap-4" noValidate>
            {children(form)}
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={form.formState.isSubmitting}>
                {cancelLabel}
              </Button>
              <Button type="submit" variant={destructive ? "destructive" : "default"} disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="animate-spin" />}
                {submitLabel}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
