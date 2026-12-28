"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Loader2, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useLogout } from "@/features/auth/hooks";
import { applyFieldErrors, getApiError, getErrorMessage } from "@/lib/errors";

import { useCreateMerchant } from "../hooks";
import { CURRENCIES, TIMEZONES, createMerchantSchema, type CreateMerchantInput } from "../schemas";

export function CreateMerchantForm() {
  const create = useCreateMerchant();
  const logout = useLogout();
  const [unavailable, setUnavailable] = useState(false);
  const form = useForm<CreateMerchantInput>({
    resolver: zodResolver(createMerchantSchema),
    defaultValues: { name: "", defaultCurrency: "BDT", timezone: "Asia/Dhaka", vatRate: "15" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setUnavailable(false);
    try {
      await create.mutateAsync(values);
    } catch (err) {
      const e = getApiError(err);
      if (e.status === 404) {
        setUnavailable(true);
        return;
      }
      if (applyFieldErrors(err, form.setError, ["name", "defaultCurrency", "timezone", "vatRate"])) return;
      form.setError("root", { message: getErrorMessage(err) });
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        {unavailable && (
          <div role="alert" className="flex gap-2 rounded-md border border-warning/25 bg-warning-soft px-3 py-2.5 text-sm">
            <Info className="mt-0.5 size-4 shrink-0 text-warning" />
            <div>
              <p className="font-medium text-foreground">Onboarding is not available yet</p>
              <p className="text-muted-foreground">
                The server cannot create businesses yet. Ask your administrator to add you to a business, or create
                one with the backend seed script, then log in again.
              </p>
            </div>
          </div>
        )}
        {form.formState.errors.root?.message && (
          <div role="alert" className="rounded-md border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger">
            {form.formState.errors.root.message}
          </div>
        )}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Business name</FormLabel>
              <FormControl>
                <Input placeholder="Acme Ltd" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="defaultCurrency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Currency</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Currency" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="vatRate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>VAT rate (%)</FormLabel>
                <FormControl>
                  <Input inputMode="decimal" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="timezone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Timezone</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Timezone" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {TIMEZONES.map((tz) => (
                    <SelectItem key={tz} value={tz}>
                      {tz}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>Billing dates and invoices use this timezone.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || logout.isPending}>
          {form.formState.isSubmitting && <Loader2 className="animate-spin" />}
          Create business
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full text-muted-foreground"
          disabled={form.formState.isSubmitting || logout.isPending}
          onClick={() => logout.mutate()}
        >
          {logout.isPending ? <Loader2 className="animate-spin" /> : <LogOut className="size-4" />}
          Log out
        </Button>
      </form>
    </Form>
  );
}
