"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { FormError, FormField } from "@/components/shared/form-field";
import { getErrorMessage } from "@/lib/api/api-error";
import { CURRENCIES, TIMEZONES } from "@/lib/constants";
import { formatDateTime } from "@/lib/format/dates";
import {
  merchantSettingsSchema,
  type MerchantSettingsFormValues,
} from "@/modules/settings/schemas/settings.schemas";
import { useUpdateMerchantSettings } from "@/modules/settings/hooks/use-settings";
import type { Merchant } from "@/modules/settings/types/settings.types";

function toFormValues(merchant: Merchant): MerchantSettingsFormValues {
  return {
    name: merchant.name,
    email: merchant.email ?? "",
    phone: merchant.phone ?? "",
    address: merchant.address ?? "",
    logoUrl: merchant.logoUrl ?? "",
    vatNumber: merchant.vatNumber ?? "",
    defaultCurrency: merchant.defaultCurrency === "USD" ? "USD" : "BDT",
    timezone: merchant.timezone || "Asia/Dhaka",
    vatRate: String(merchant.vatRate ?? "0"),
    invoicePrefix: merchant.invoicePrefix ?? "INV",
    invoiceDueDays: String(merchant.invoiceDueDays ?? 7),
  };
}

export function MerchantSettingsForm({ merchant }: { merchant: Merchant }) {
  const mutation = useUpdateMerchantSettings();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<MerchantSettingsFormValues>({
    resolver: zodResolver(merchantSettingsSchema),
    defaultValues: toFormValues(merchant),
  });

  const timezoneOptions = TIMEZONES.includes(merchant.timezone)
    ? TIMEZONES
    : [merchant.timezone, ...TIMEZONES].filter(Boolean);

  async function onSubmit(values: MerchantSettingsFormValues) {
    setFormError(null);
    try {
      const updated = await mutation.mutateAsync({
        name: values.name.trim(),
        email: values.email?.trim() || undefined,
        phone: values.phone?.trim() || undefined,
        address: values.address?.trim() || undefined,
        logoUrl: values.logoUrl?.trim() || undefined,
        vatNumber: values.vatNumber?.trim() || undefined,
        defaultCurrency: values.defaultCurrency,
        timezone: values.timezone,
        vatRate: Number(values.vatRate),
        invoicePrefix: values.invoicePrefix.trim().toUpperCase(),
        invoiceDueDays: Number(values.invoiceDueDays),
      });
      reset(toFormValues(updated));
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <FormError message={formError} />

      <Card>
        <CardHeader>
          <CardTitle>Business details</CardTitle>
          <p className="text-xs text-muted-foreground">
            Shown on invoices and used as the billing contact for your customers.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 pt-4 sm:grid-cols-2">
          <FormField label="Business name" htmlFor="merchant-name" error={errors.name?.message} required>
            <Input
              id="merchant-name"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
          </FormField>
          <FormField
            label="Workspace slug"
            htmlFor="merchant-slug"
            hint="Used in URLs and invoice references. Contact support to change it."
          >
            <Input id="merchant-slug" value={merchant.slug} disabled readOnly />
          </FormField>
          <FormField label="Billing email" htmlFor="merchant-email" error={errors.email?.message}>
            <Input
              id="merchant-email"
              type="email"
              placeholder="billing@company.com"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </FormField>
          <FormField label="Phone" htmlFor="merchant-phone" error={errors.phone?.message}>
            <Input
              id="merchant-phone"
              type="tel"
              placeholder="+880 1XXX XXXXXX"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
          </FormField>
          <FormField
            label="Business address"
            htmlFor="merchant-address"
            error={errors.address?.message}
            className="sm:col-span-2"
          >
            <Textarea
              id="merchant-address"
              rows={3}
              placeholder="Street, city, postal code"
              aria-invalid={Boolean(errors.address)}
              {...register("address")}
            />
          </FormField>
          <FormField
            label="Logo URL"
            htmlFor="merchant-logo"
            error={errors.logoUrl?.message}
            hint="Optional. A public https link to your logo for invoices."
          >
            <Input
              id="merchant-logo"
              placeholder="https://company.com/logo.png"
              aria-invalid={Boolean(errors.logoUrl)}
              {...register("logoUrl")}
            />
          </FormField>
          <FormField
            label="VAT / BIN registration number"
            htmlFor="merchant-vat"
            error={errors.vatNumber?.message}
            hint="Optional. Displayed on invoices you issue."
          >
            <Input
              id="merchant-vat"
              placeholder="e.g. 001234567-0101"
              aria-invalid={Boolean(errors.vatNumber)}
              {...register("vatNumber")}
            />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Billing defaults</CardTitle>
          <p className="text-xs text-muted-foreground">
            Defaults applied to new invoices and subscriptions. Existing records keep the
            values captured when they were created.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 pt-4 sm:grid-cols-2">
          <FormField
            label="Default currency"
            htmlFor="merchant-currency"
            error={errors.defaultCurrency?.message}
            required
          >
            <NativeSelect id="merchant-currency" {...register("defaultCurrency")}>
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <FormField
            label="Timezone"
            htmlFor="merchant-timezone"
            error={errors.timezone?.message}
            hint="Billing dates and renewal schedules use this timezone."
            required
          >
            <NativeSelect id="merchant-timezone" {...register("timezone")}>
              {timezoneOptions.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <FormField
            label="VAT rate (%)"
            htmlFor="merchant-vat-rate"
            error={errors.vatRate?.message}
            hint="Applied to new invoices. Bangladesh standard VAT is 15%."
            required
          >
            <Input
              id="merchant-vat-rate"
              inputMode="decimal"
              placeholder="15.00"
              aria-invalid={Boolean(errors.vatRate)}
              {...register("vatRate")}
            />
          </FormField>
          <FormField
            label="Invoice prefix"
            htmlFor="merchant-prefix"
            error={errors.invoicePrefix?.message}
            hint="Invoice numbers look like PREFIX-YYYY-0001."
            required
          >
            <Input
              id="merchant-prefix"
              placeholder="INV"
              aria-invalid={Boolean(errors.invoicePrefix)}
              {...register("invoicePrefix")}
            />
          </FormField>
          <FormField
            label="Invoice due days"
            htmlFor="merchant-due-days"
            error={errors.invoiceDueDays?.message}
            hint="Days after issue before an unpaid invoice becomes overdue."
            required
          >
            <Input
              id="merchant-due-days"
              type="number"
              min={0}
              max={365}
              aria-invalid={Boolean(errors.invoiceDueDays)}
              {...register("invoiceDueDays")}
            />
          </FormField>
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-zinc-900">Workspace status</p>
            <div className="flex h-9 items-center gap-2 text-sm text-muted-foreground">
              <span
                className={`size-1.5 rounded-full ${merchant.isActive ? "bg-emerald-500" : "bg-zinc-400"}`}
                aria-hidden="true"
              />
              {merchant.isActive ? "Active" : "Inactive"}
              <span className="text-zinc-300">·</span>
              {merchant.isSandbox ? "Sandbox" : "Live"}
              {merchant.nextInvoiceSeq ? (
                <>
                  <span className="text-zinc-300">·</span>
                  Next invoice #{merchant.nextInvoiceSeq}
                </>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Last updated {formatDateTime(merchant.updatedAt)}
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFormError(null);
              reset(toFormValues(merchant));
            }}
            disabled={!isDirty || mutation.isPending}
          >
            Discard changes
          </Button>
          <Button type="submit" loading={mutation.isPending} disabled={!isDirty}>
            {!mutation.isPending ? <Save /> : null}
            Save changes
          </Button>
        </div>
      </div>
    </form>
  );
}
