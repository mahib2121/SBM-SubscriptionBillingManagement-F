"use client";

import { useState } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Info, Save, ShieldCheck, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/empty-state";
import { FormError, FormField } from "@/components/shared/form-field";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDateTime } from "@/lib/format/dates";
import {
  gatewayConfigSchema,
  type GatewayConfigFormValues,
} from "@/modules/gateways/schemas/gateways.schemas";
import {
  useGatewayConfig,
  useUpdateGatewayConfig,
} from "@/modules/gateways/hooks/use-gateways";
import type { GatewayConfig } from "@/modules/gateways/types/gateways.types";

function GatewayForm({ config }: { config: GatewayConfig }) {
  const mutation = useUpdateGatewayConfig();
  const [formError, setFormError] = useState<string | null>(null);
  const hasStoredSecret =
    config.hasSecret ?? config.hasStorePassword ?? Boolean(config.storeId);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    formState: { errors, isDirty },
  } = useForm<GatewayConfigFormValues>({
    resolver: zodResolver(gatewayConfigSchema),
    defaultValues: {
      storeId: config.storeId ?? "",
      storePassword: "",
      isSandbox: config.isSandbox ?? true,
      isActive: config.isActive ?? true,
    },
  });

  async function onSubmit(values: GatewayConfigFormValues) {
    setFormError(null);
    const password = values.storePassword?.trim() ?? "";
    if (!hasStoredSecret && !password) {
      setError("storePassword", {
        message: "Enter the store password to connect the gateway.",
      });
      return;
    }
    try {
      const updated = await mutation.mutateAsync({
        storeId: values.storeId.trim(),
        storePassword: password || undefined,
        isSandbox: values.isSandbox,
        isActive: values.isActive,
      });
      reset({
        storeId: updated?.storeId ?? values.storeId.trim(),
        storePassword: "",
        isSandbox: updated?.isSandbox ?? values.isSandbox,
        isActive: updated?.isActive ?? values.isActive,
      });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <FormError message={formError} />

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>SSLCommerz</CardTitle>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Accept cards, bKash and Nagad through your own SSLCommerz merchant account.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                config.isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {config.isActive ? "Active" : "Inactive"}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                config.isSandbox
                  ? "bg-amber-50 text-amber-700"
                  : "bg-indigo-50 text-indigo-700"
              }`}
            >
              {config.isSandbox ? "Sandbox" : "Live"}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-5 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Store ID"
              htmlFor="gateway-store-id"
              error={errors.storeId?.message}
              required
            >
              <Input
                id="gateway-store-id"
                autoComplete="off"
                placeholder="your-store-id"
                aria-invalid={Boolean(errors.storeId)}
                {...register("storeId")}
              />
            </FormField>
            <FormField
              label="Store password"
              htmlFor="gateway-store-password"
              error={errors.storePassword?.message}
              hint={
                hasStoredSecret
                  ? "A password is already saved. Leave blank to keep it unchanged."
                  : "Required for the first setup."
              }
              required={!hasStoredSecret}
            >
              <Input
                id="gateway-store-password"
                type="password"
                autoComplete="new-password"
                placeholder={hasStoredSecret ? "•••••••• (unchanged)" : "Enter store password"}
                aria-invalid={Boolean(errors.storePassword)}
                {...register("storePassword")}
              />
            </FormField>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Controller
              control={control}
              name="isSandbox"
              render={({ field }) => (
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                    className="mt-0.5"
                  />
                  <span>
                    <span className="block text-sm font-medium text-zinc-900">
                      Sandbox mode
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      Use SSLCommerz sandbox endpoints. Turn off only when you are ready to
                      accept real payments.
                    </span>
                  </span>
                </label>
              )}
            />
            <Controller
              control={control}
              name="isActive"
              render={({ field }) => (
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                    className="mt-0.5"
                  />
                  <span>
                    <span className="block text-sm font-medium text-zinc-900">
                      Gateway active
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      Allow customers to pay invoices online through SSLCommerz. Inactive
                      gateways are hidden from pay links.
                    </span>
                  </span>
                </label>
              )}
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5" />
              Secrets are encrypted on the server and never returned by the API.
            </p>
            <div className="flex items-center gap-2">
              {config.updatedAt ? (
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  Updated {formatDateTime(config.updatedAt)}
                </span>
              ) : null}
              <Button type="submit" loading={mutation.isPending} disabled={!isDirty}>
                {!mutation.isPending ? <Save /> : null}
                Save gateway
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

export function GatewaySettingsContent() {
  const query = useGatewayConfig();

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/settings">
          <ArrowLeft />
          Merchant settings
        </Link>
      </Button>

      <PageHeader
        title="Payment gateways"
        description="Connect your online payment provider and review how payments are collected."
      />

      <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p className="leading-relaxed">
          Online payments in the MVP are processed through SSLCommerz. Bank transfers,
          cash and cheques are recorded manually on an invoice and need no gateway setup.
        </p>
      </div>

      {query.isPending ? (
        <Card>
          <CardContent className="space-y-4 py-6">
            <Skeleton className="h-5 w-40" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      ) : query.isError ? (
        <div className="rounded-xl border bg-card">
          <ErrorState
            title="Gateway configuration unavailable"
            message={getErrorMessage(query.error)}
            onRetry={() => void query.refetch()}
          />
        </div>
      ) : (
        <GatewayForm key={query.data.updatedAt ?? "gateway"} config={query.data} />
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <WalletCards className="size-4 text-muted-foreground" />
            Manual payments
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-3 text-sm leading-relaxed text-muted-foreground">
          Record bank transfers, cash and cheque payments directly from an invoice. Manual
          payments update the invoice balance immediately and never require gateway
          credentials.
        </CardContent>
      </Card>
    </div>
  );
}
