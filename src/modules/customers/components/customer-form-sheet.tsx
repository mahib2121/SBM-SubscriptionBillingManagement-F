"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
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
import {
  customerSchema,
  type CustomerFormValues,
} from "@/modules/customers/schemas/customers.schemas";
import {
  useCreateCustomer,
  useUpdateCustomer,
} from "@/modules/customers/hooks/use-customers";
import type { Customer } from "@/modules/customers/types/customers.types";

interface CustomerFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer | null;
}

const emptyValues: CustomerFormValues = {
  name: "",
  email: "",
  phone: "",
  company: "",
  billingAddress: "",
  vatNumber: "",
};

export function CustomerFormSheet(props: CustomerFormSheetProps) {
  if (!props.open) return null;
  return <CustomerFormSheetContent {...props} />;
}

function CustomerFormSheetContent({
  open,
  onOpenChange,
  customer,
}: CustomerFormSheetProps) {
  const isEdit = Boolean(customer);
  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();
  const [formError, setFormError] = useState<string | null>(null);
  const pending = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: customer
      ? {
          name: customer.name,
          email: customer.email,
          phone: customer.phone ?? "",
          company: customer.company ?? "",
          billingAddress: customer.billingAddress ?? "",
          vatNumber: customer.vatNumber ?? "",
        }
      : emptyValues,
  });

  async function onSubmit(values: CustomerFormValues) {
    setFormError(null);
    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone?.trim() || undefined,
      company: values.company?.trim() || undefined,
      billingAddress: values.billingAddress?.trim() || undefined,
      vatNumber: values.vatNumber?.trim() || undefined,
    };
    try {
      if (customer) {
        await updateMutation.mutateAsync({ id: customer.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onOpenChange(false);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <Sheet open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <SheetContent className="max-w-xl">
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit customer" : "New customer"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update contact and billing details. Existing invoices keep the details captured when issued."
              : "Add the person or company you will bill. Invoices and payment links go to this email."}
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col" noValidate>
          <SheetBody className="space-y-5">
            <FormError message={formError} />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Customer name" htmlFor="customer-name" error={errors.name?.message} required>
                <Input
                  id="customer-name"
                  placeholder="e.g. Ayesha Rahman"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
              </FormField>
              <FormField label="Company" htmlFor="customer-company" error={errors.company?.message}>
                <Input id="customer-company" placeholder="Optional" {...register("company")} />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Billing email" htmlFor="customer-email" error={errors.email?.message} required>
                <Input
                  id="customer-email"
                  type="email"
                  placeholder="billing@company.com"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email")}
                />
              </FormField>
              <FormField label="Phone" htmlFor="customer-phone" error={errors.phone?.message}>
                <Input id="customer-phone" type="tel" placeholder="Optional" {...register("phone")} />
              </FormField>
            </div>

            <FormField
              label="Billing address"
              htmlFor="customer-address"
              error={errors.billingAddress?.message}
            >
              <Textarea
                id="customer-address"
                rows={3}
                placeholder="Street, city, postal code"
                {...register("billingAddress")}
              />
            </FormField>

            <FormField
              label="VAT / BIN number"
              htmlFor="customer-vat"
              error={errors.vatNumber?.message}
              hint="Optional. Shown on invoices when provided."
            >
              <Input id="customer-vat" placeholder="Optional" {...register("vatNumber")} />
            </FormField>
          </SheetBody>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              {isEdit ? "Save changes" : "Create customer"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
