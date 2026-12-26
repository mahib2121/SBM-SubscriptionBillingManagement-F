"use client";

import { FormDialog } from "@/components/shared/form-dialog";

import { useCreateCustomer, useUpdateCustomer } from "../hooks";
import {
  customerSchema,
  customerToFormValues,
  diffCustomerInput,
  emptyCustomerValues,
  formValuesToCustomerInput,
} from "../schemas";
import type { Customer } from "../types";
import { CustomerFields } from "./customer-fields";

/** "New customer" dialog. 409 CUSTOMER_EMAIL_EXISTS lands on the email field (FormDialog). */
export function CreateCustomerDialog({
  trigger,
  open,
  onOpenChange,
  onCreated,
}: {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onCreated?: (customer: Customer) => void;
}) {
  const create = useCreateCustomer();
  return (
    <FormDialog
      trigger={trigger}
      open={open}
      onOpenChange={onOpenChange}
      title="New customer"
      description="Customers receive invoices. They do not log in."
      schema={customerSchema}
      defaultValues={emptyCustomerValues}
      submitLabel="Create customer"
      successMessage="Customer created"
      size="lg"
      onSubmit={async (values) => {
        const customer = await create.mutateAsync(formValuesToCustomerInput(values));
        onCreated?.(customer);
      }}
    >
      {(form) => <CustomerFields form={form} />}
    </FormDialog>
  );
}

export function EditCustomerDialog({ customer, trigger }: { customer: Customer; trigger: React.ReactNode }) {
  const update = useUpdateCustomer(customer.id);
  return (
    <FormDialog
      trigger={trigger}
      title="Edit customer"
      description="Changes apply to future invoices. Issued invoices keep the details they were created with."
      schema={customerSchema}
      defaultValues={customerToFormValues(customer)}
      submitLabel="Save changes"
      successMessage="Customer updated"
      size="lg"
      onSubmit={async (values) => {
        const changes = diffCustomerInput(customer, formValuesToCustomerInput(values));
        // PATCH needs at least one field; nothing changed means nothing to send.
        if (Object.keys(changes).length === 0) return;
        await update.mutateAsync(changes);
      }}
    >
      {(form) => <CustomerFields form={form} />}
    </FormDialog>
  );
}
