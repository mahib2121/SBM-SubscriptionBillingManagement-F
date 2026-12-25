"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";

import { FormDialog } from "@/components/shared/form-dialog";
import { Money } from "@/components/shared/money";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMerchantLocale } from "@/features/merchant/hooks";
import { useProductOptions } from "@/features/products/hooks";
import { getApiError } from "@/lib/errors";
import { formatInterval, humanizeEnum } from "@/lib/format";
import { BILLING_INTERVALS } from "@/types/api";

import { friendlyPlanError, PLAN_ERRORS, useCreatePlan, useUpdatePlan } from "../hooks";
import {
  createPlanSchema,
  toMoneyString,
  updatePlanSchema,
  type CreatePlanFormValues,
  type UpdatePlanFormValues,
} from "../schemas";
import type { Plan, UpdatePlanInput } from "../types";

// ---- Shared field pieces -----------------------------------------------------

type NameAmountForm = UseFormReturn<CreatePlanFormValues> | UseFormReturn<UpdatePlanFormValues>;

function TextField({
  form,
  name,
  label,
  description,
  inputMode,
  placeholder,
  suffix,
}: {
  form: NameAmountForm;
  name: "name" | "amount" | "trialDays" | "setupFee";
  label: string;
  description?: React.ReactNode;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  placeholder?: string;
  suffix?: string;
}) {
  // Both forms share these fields with the same (string) types.
  const f = form as UseFormReturn<UpdatePlanFormValues>;
  return (
    <FormField
      control={f.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <div className="flex items-center gap-2">
            <FormControl>
              <Input {...field} inputMode={inputMode} placeholder={placeholder} autoComplete="off" />
            </FormControl>
            {suffix && <span className="shrink-0 text-sm text-muted-foreground">{suffix}</span>}
          </div>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// ---- Create ------------------------------------------------------------------

export interface CreatePlanDialogProps {
  trigger: React.ReactNode;
  /** Lock the product (e.g. when opened from a product page). */
  product?: { id: string; name: string };
}

export function CreatePlanDialog({ trigger, product }: CreatePlanDialogProps) {
  const create = useCreatePlan();
  const { currency } = useMerchantLocale();

  return (
    <FormDialog
      trigger={trigger}
      title="New plan"
      description="A price and billing interval for a product. Customers subscribe to plans."
      size="lg"
      schema={createPlanSchema}
      defaultValues={{
        productId: product?.id ?? "",
        name: "",
        amount: "",
        currency,
        interval: "MONTH",
        intervalCount: "1",
        trialDays: "0",
        setupFee: "0",
      }}
      submitLabel="Create plan"
      successMessage="Plan created"
      onSubmit={async (v, form) => {
        try {
          await create.mutateAsync({
            productId: v.productId,
            name: v.name,
            amount: toMoneyString(v.amount),
            currency: v.currency.toUpperCase(),
            interval: v.interval,
            intervalCount: Number(v.intervalCount),
            trialDays: Number(v.trialDays),
            setupFee: toMoneyString(v.setupFee),
          });
        } catch (err) {
          const code = getApiError(err).code;
          if (code === "PRODUCT_INACTIVE" || code === "PRODUCT_NOT_FOUND") {
            form.setError("productId", { type: "server", message: PLAN_ERRORS[code] });
          }
          throw friendlyPlanError(err);
        }
      }}
    >
      {(form) => (
        <>
          {product ? (
            <div className="grid gap-1">
              <p className="text-sm font-medium">Product</p>
              <p className="text-sm">{product.name}</p>
            </div>
          ) : (
            <ProductSelectField form={form} />
          )}
          <TextField form={form} name="name" label="Plan name" placeholder="Pro Monthly" />
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <TextField form={form} name="amount" label="Price" inputMode="decimal" placeholder="2500.00" />
            <FormField
              control={form.control}
              name="currency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Currency</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      maxLength={3}
                      autoComplete="off"
                      className="uppercase"
                      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="intervalCount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bill every</FormLabel>
                  <FormControl>
                    <Input {...field} inputMode="numeric" autoComplete="off" />
                  </FormControl>
                  <FormDescription>1 to 12</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="interval"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Interval</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {BILLING_INTERVALS.map((i) => (
                        <SelectItem key={i} value={i}>
                          {humanizeEnum(i)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <IntervalPreview form={form} />
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              form={form}
              name="trialDays"
              label="Trial days"
              inputMode="numeric"
              description="0 for no trial, up to 365"
            />
            <TextField
              form={form}
              name="setupFee"
              label="Setup fee"
              inputMode="decimal"
              description="Charged once, on the first invoice"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Product, currency and billing interval cannot be changed after the plan is created.
          </p>
        </>
      )}
    </FormDialog>
  );
}

function IntervalPreview({ form }: { form: UseFormReturn<CreatePlanFormValues> }) {
  const interval = form.watch("interval");
  const count = Number(form.watch("intervalCount"));
  if (!Number.isInteger(count) || count < 1 || count > 12) return null;
  return <FormDescription>Bills {formatInterval(count, interval)}</FormDescription>;
}

function ProductSelectField({ form }: { form: UseFormReturn<CreatePlanFormValues> }) {
  const products = useProductOptions("active");
  const items = products.data?.data ?? [];
  const none = !products.isLoading && !products.error && items.length === 0;

  return (
    <FormField
      control={form.control}
      name="productId"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Product</FormLabel>
          <Select value={field.value} onValueChange={field.onChange} disabled={products.isLoading || none}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={
                    products.isLoading ? "Loading products…" : none ? "No active products" : "Pick a product"
                  }
                />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {items.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {none && (
            <FormDescription>
              <Link href="/products" className="text-primary hover:underline">
                Create a product
              </Link>{" "}
              first, then add plans to it.
            </FormDescription>
          )}
          {products.error ? (
            <p className="text-sm text-destructive">Could not load products. Close and try again.</p>
          ) : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// ---- Edit --------------------------------------------------------------------

export function EditPlanDialog({ plan, trigger }: { plan: Plan; trigger: React.ReactNode }) {
  const update = useUpdatePlan(plan.id);

  return (
    <FormDialog
      trigger={trigger}
      title="Edit plan"
      description="Changes apply to new subscriptions only. Existing subscriptions keep the price they started with."
      schema={updatePlanSchema}
      defaultValues={{
        name: plan.name,
        amount: plan.amount,
        trialDays: String(plan.trialDays),
        setupFee: plan.setupFee,
      }}
      successMessage="Plan updated"
      onSubmit={async (v) => {
        // Send only what changed; PATCH needs at least one field.
        const body: UpdatePlanInput = {};
        if (v.name !== plan.name) body.name = v.name;
        const amount = toMoneyString(v.amount);
        if (amount !== toMoneyString(plan.amount)) body.amount = amount;
        if (Number(v.trialDays) !== plan.trialDays) body.trialDays = Number(v.trialDays);
        const setupFee = toMoneyString(v.setupFee);
        if (setupFee !== toMoneyString(plan.setupFee)) body.setupFee = setupFee;
        if (Object.keys(body).length === 0) return;
        try {
          await update.mutateAsync(body);
        } catch (err) {
          throw friendlyPlanError(err);
        }
      }}
    >
      {(form) => (
        <>
          <div className="flex gap-2 rounded-md border bg-muted/40 px-3 py-2.5 text-sm">
            <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="grid gap-1">
              <p>
                <span className="text-muted-foreground">Product:</span> {plan.product?.name ?? "–"} ·{" "}
                <span className="text-muted-foreground">Currency:</span> {plan.currency} ·{" "}
                <span className="text-muted-foreground">Billing:</span>{" "}
                {formatInterval(plan.intervalCount, plan.interval)}
              </p>
              <p className="text-muted-foreground">
                These cannot change. To change them, create a new plan and archive this one.
              </p>
            </div>
          </div>
          <TextField form={form} name="name" label="Plan name" />
          <TextField
            form={form}
            name="amount"
            label="Price"
            inputMode="decimal"
            suffix={plan.currency}
            description={
              <>
                Currently <Money amount={plan.amount} currency={plan.currency} />
              </>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField form={form} name="trialDays" label="Trial days" inputMode="numeric" description="0 to 365" />
            <TextField
              form={form}
              name="setupFee"
              label="Setup fee"
              inputMode="decimal"
              suffix={plan.currency}
              description="Charged once, on the first invoice"
            />
          </div>
        </>
      )}
    </FormDialog>
  );
}
