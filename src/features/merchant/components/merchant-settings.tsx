"use client";

import { useEffect } from "react";
import { useForm, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock } from "lucide-react";

import { DateText, DescriptionList, DetailRow, DetailSkeleton, ErrorState, useHasRole } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TIMEZONES } from "@/features/onboarding/schemas";
import { applyFieldErrors, toastApiError } from "@/lib/errors";

import { useMerchant, useUpdateMerchant } from "../hooks";
import type { Merchant } from "../types";
import {
  MERCHANT_SETTINGS_FIELDS,
  merchantSettingsSchema,
  toFormValues,
  toPatchBody,
  type MerchantSettingsField,
  type MerchantSettingsValues,
} from "./merchant-settings-schema";

export function MerchantSettings() {
  const q = useMerchant();
  const isOwner = useHasRole(["OWNER"]);

  if (q.isLoading) return <DetailSkeleton />;
  if (q.error || !q.data) {
    return (
      <div className="rounded-lg border bg-card">
        <ErrorState title="Could not load the business" error={q.error} onRetry={() => q.refetch()} />
      </div>
    );
  }
  return (
    <div className="grid gap-4">
      {isOwner ? <MerchantSettingsForm merchant={q.data} /> : <MerchantSettingsReadOnly merchant={q.data} />}
      <AccountCard merchant={q.data} />
    </div>
  );
}

function AccountCard({ merchant }: { merchant: Merchant }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account</CardTitle>
        <CardDescription>Set when the business was created. These cannot be changed here.</CardDescription>
      </CardHeader>
      <CardContent>
        <DescriptionList columns={3}>
          <DetailRow label="Slug">
            <span className="font-mono text-xs">{merchant.slug}</span>
          </DetailRow>
          <DetailRow label="Mode">
            {merchant.isSandbox ? <Badge variant="warning">Sandbox</Badge> : <Badge variant="success">Live</Badge>}
          </DetailRow>
          <DetailRow label="Next invoice number">
            <span className="tabular">
              {merchant.invoicePrefix}-{merchant.nextInvoiceSeq}
            </span>
          </DetailRow>
          <DetailRow label="Created">
            <DateText value={merchant.createdAt} />
          </DetailRow>
          <DetailRow label="Last updated">
            <DateText value={merchant.updatedAt} withTime />
          </DetailRow>
        </DescriptionList>
      </CardContent>
    </Card>
  );
}

function MerchantSettingsReadOnly({ merchant: m }: { merchant: Merchant }) {
  return (
    <>
      <p className="flex items-center gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
        <Lock className="size-4 shrink-0" />
        Only an owner can change these settings.
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Business profile</CardTitle>
        </CardHeader>
        <CardContent>
          <DescriptionList>
            <DetailRow label="Name">{m.name}</DetailRow>
            <DetailRow label="Billing email">{m.email}</DetailRow>
            <DetailRow label="Phone">{m.phone}</DetailRow>
            <DetailRow label="VAT / BIN number">{m.vatNumber}</DetailRow>
            <DetailRow label="Address" className="sm:col-span-2">
              {m.address}
            </DetailRow>
            <DetailRow label="Logo URL" className="sm:col-span-2">
              {m.logoUrl}
            </DetailRow>
          </DescriptionList>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Billing</CardTitle>
        </CardHeader>
        <CardContent>
          <DescriptionList columns={3}>
            <DetailRow label="Default currency">{m.defaultCurrency}</DetailRow>
            <DetailRow label="Timezone">{m.timezone}</DetailRow>
            <DetailRow label="VAT rate">{m.vatRate}%</DetailRow>
            <DetailRow label="Invoice prefix">{m.invoicePrefix}</DetailRow>
            <DetailRow label="Payment terms">
              {m.invoiceDueDays} {m.invoiceDueDays === 1 ? "day" : "days"}
            </DetailRow>
          </DescriptionList>
        </CardContent>
      </Card>
    </>
  );
}

function TextField({
  control,
  name,
  label,
  description,
  ...input
}: {
  control: Control<MerchantSettingsValues>;
  name: MerchantSettingsField;
  label: string;
  description?: string;
} & Omit<React.ComponentProps<typeof Input>, "name">) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input {...input} {...field} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function MerchantSettingsForm({ merchant }: { merchant: Merchant }) {
  const update = useUpdateMerchant();
  const initial = toFormValues(merchant);
  const form = useForm<MerchantSettingsValues>({
    resolver: zodResolver(merchantSettingsSchema),
    defaultValues: initial,
  });

  // Keep the form in step with the saved merchant (after save or a refetch).
  const updatedAt = merchant.updatedAt;
  useEffect(() => {
    form.reset(toFormValues(merchant));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedAt]);

  const timezones = Array.from(new Set([merchant.timezone, ...TIMEZONES].filter(Boolean)));

  const onSubmit = form.handleSubmit(async (values) => {
    const body = toPatchBody(values, toFormValues(merchant));
    if (Object.keys(body).length === 0) return;
    try {
      const saved = await update.mutateAsync(body);
      form.reset(toFormValues(saved));
    } catch (err) {
      if (!applyFieldErrors(err, form.setError, MERCHANT_SETTINGS_FIELDS)) toastApiError(err);
    }
  });

  const { isDirty, isSubmitting } = form.formState;

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Business profile</CardTitle>
            <CardDescription>Shown on invoices and emails to your customers.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <TextField control={form.control} name="name" label="Business name" autoComplete="organization" />
            <TextField control={form.control} name="email" label="Billing email" type="email" autoComplete="email" />
            <TextField control={form.control} name="phone" label="Phone" type="tel" autoComplete="tel" />
            <TextField control={form.control} name="vatNumber" label="VAT / BIN number" />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="sm:col-span-2">
              <TextField
                control={form.control}
                name="logoUrl"
                label="Logo URL"
                type="url"
                placeholder="https://"
                description="A public image URL used on invoices."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Billing</CardTitle>
            <CardDescription>
              Changes apply to invoices created from now on. Existing invoices keep their numbers and totals.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <TextField
              control={form.control}
              name="defaultCurrency"
              label="Default currency"
              maxLength={3}
              className="uppercase"
              description="3-letter code, e.g. BDT."
            />
            <FormField
              control={form.control}
              name="timezone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Timezone</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Pick a timezone" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {timezones.map((tz) => (
                        <SelectItem key={tz} value={tz}>
                          {tz}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>Dates and billing months use this timezone.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <TextField
              control={form.control}
              name="vatRate"
              label="VAT rate (%)"
              inputMode="decimal"
              description="0 to 100, up to 2 decimals."
            />
            <TextField
              control={form.control}
              name="invoicePrefix"
              label="Invoice prefix"
              maxLength={20}
              className="uppercase"
              description="Start of every invoice number."
            />
            <TextField
              control={form.control}
              name="invoiceDueDays"
              label="Payment terms (days)"
              inputMode="numeric"
              description="Days from issue to due date."
            />
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={!isDirty || isSubmitting}
            onClick={() => form.reset(toFormValues(merchant))}
          >
            Discard changes
          </Button>
          <Button type="submit" disabled={!isDirty || isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" />}
            Save changes
          </Button>
        </div>
      </form>
    </Form>
  );
}
