"use client";

import { FormDialog } from "@/components/shared/form-dialog";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useCreateCustomer } from "@/features/customers/hooks";
import { customerSchema, emptyCustomerValues, formValuesToCustomerInput } from "@/features/customers/schemas";
import type { Customer } from "@/features/customers/types";

/**
 * Inline "+ New customer" from the new-subscription flow: just name, email and company.
 * The full form lives on /customers. 409 CUSTOMER_EMAIL_EXISTS lands on the email field.
 */
export function QuickCustomerDialog({
  open,
  onOpenChange,
  initialName,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialName?: string;
  onCreated: (customer: Customer) => void;
}) {
  const create = useCreateCustomer();
  const looksLikeEmail = !!initialName && initialName.includes("@");
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="New customer"
      description="You can add phone, address and VAT number later from the customer page."
      schema={customerSchema}
      defaultValues={{
        ...emptyCustomerValues,
        name: looksLikeEmail ? "" : (initialName ?? ""),
        email: looksLikeEmail ? (initialName ?? "") : "",
      }}
      submitLabel="Create customer"
      successMessage="Customer created"
      onSubmit={async (values) => {
        const customer = await create.mutateAsync(formValuesToCustomerInput(values));
        onCreated(customer);
      }}
    >
      {(form) => (
        <>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input autoComplete="off" maxLength={160} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="off" maxLength={254} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Company <span className="font-normal text-muted-foreground">(optional)</span>
                </FormLabel>
                <FormControl>
                  <Input autoComplete="off" maxLength={160} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </FormDialog>
  );
}
