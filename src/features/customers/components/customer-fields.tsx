"use client";

import type { UseFormReturn } from "react-hook-form";

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import type { CustomerFormValues } from "../schemas";

type CustomerForm = UseFormReturn<CustomerFormValues, unknown, CustomerFormValues>;

function Optional() {
  return <span className="font-normal text-muted-foreground">(optional)</span>;
}

/** Inputs for the customer create / edit dialogs. `compact` shows only name, email and company. */
export function CustomerFields({ form, compact = false }: { form: CustomerForm; compact?: boolean }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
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
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="company"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Company <Optional />
              </FormLabel>
              <FormControl>
                <Input autoComplete="off" maxLength={160} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {!compact && (
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Phone <Optional />
                </FormLabel>
                <FormControl>
                  <Input type="tel" autoComplete="off" maxLength={30} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </div>
      {!compact && (
        <>
          <FormField
            control={form.control}
            name="billingAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Billing address <Optional />
                </FormLabel>
                <FormControl>
                  <Textarea rows={3} maxLength={500} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="vatNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  VAT / BIN number <Optional />
                </FormLabel>
                <FormControl>
                  <Input autoComplete="off" maxLength={80} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </>
  );
}
