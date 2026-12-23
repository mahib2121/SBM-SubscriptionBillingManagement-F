"use client";

import { useState } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  BILLING_INTERVALS,
  CURRENCIES,
  STATUS_LABELS,
} from "@/lib/constants";
import {
  planSchema,
  type PlanFormValues,
} from "@/modules/plans/schemas/plans.schemas";
import {
  useCreatePlan,
  useUpdatePlan,
} from "@/modules/plans/hooks/use-plans";
import { useProducts } from "@/modules/products/hooks/use-products";
import type { Plan } from "@/modules/plans/types/plans.types";

interface PlanFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan?: Plan | null;
}

const emptyValues: PlanFormValues = {
  productId: "",
  name: "",
  amount: "",
  currency: "BDT",
  interval: "MONTH",
  intervalCount: "1",
  trialDays: "0",
  setupFee: "0",
};

export function PlanFormSheet(props: PlanFormSheetProps) {
  if (!props.open) return null;
  return <PlanFormSheetContent {...props} />;
}

function PlanFormSheetContent({ open, onOpenChange, plan }: PlanFormSheetProps) {
  const isEdit = Boolean(plan);
  const createMutation = useCreatePlan();
  const updateMutation = useUpdatePlan();
  const productsQuery = useProducts({ page: 1, limit: 100, status: "ACTIVE" });
  const [formError, setFormError] = useState<string | null>(null);
  const pending = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema),
    defaultValues: plan
      ? {
          productId: plan.productId,
          name: plan.name,
          amount: plan.amount,
          currency: plan.currency === "USD" ? "USD" : "BDT",
          interval: plan.interval,
          intervalCount: String(plan.intervalCount),
          trialDays: String(plan.trialDays),
          setupFee: plan.setupFee,
        }
      : emptyValues,
  });

  const products = productsQuery.data?.items ?? [];
  const productOptions = [...products];
  if (plan?.productId && !productOptions.some((item) => item.id === plan.productId)) {
    productOptions.unshift({
      id: plan.productId,
      name: plan.product?.name ?? "Current product",
      description: null,
      isActive: plan.product?.isActive ?? true,
      createdAt: "",
      updatedAt: "",
    });
  }

  async function onSubmit(values: PlanFormValues) {
    setFormError(null);
    const payload = {
      productId: values.productId,
      name: values.name.trim(),
      amount: Number(values.amount),
      currency: values.currency,
      interval: values.interval,
      intervalCount: Number(values.intervalCount),
      trialDays: Number(values.trialDays),
      setupFee: Number(values.setupFee),
    };
    try {
      if (plan) {
        await updateMutation.mutateAsync({ id: plan.id, payload });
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
      <SheetContent className="max-w-2xl">
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit plan" : "New plan"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Changes to pricing apply to new subscriptions only. Existing subscriptions keep their agreed terms."
              : "Define the price, billing cadence and trial for this subscription plan."}
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col" noValidate>
          <SheetBody className="space-y-5">
            <FormError message={formError} />

            <FormField label="Product" htmlFor="plan-product" error={errors.productId?.message} required>
              <Controller
                control={control}
                name="productId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="plan-product"
                      aria-invalid={Boolean(errors.productId)}
                      disabled={
                        productsQuery.isPending ||
                        (productsQuery.isError && productOptions.length === 0)
                      }
                    >
                      <SelectValue
                        placeholder={
                          productsQuery.isPending
                            ? "Loading products…"
                            : productsQuery.isError && productOptions.length === 0
                              ? "Products unavailable"
                              : "Select a product"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {productOptions.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name}
                          {!product.isActive ? " (archived)" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {productsQuery.isError ? (
                <p className="text-xs text-destructive" role="alert">
                  Could not load products.{" "}
                  <button
                    type="button"
                    onClick={() => void productsQuery.refetch()}
                    className="font-medium underline underline-offset-2 outline-none hover:text-destructive/80 focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    Try again
                  </button>
                </p>
              ) : productOptions.length === 0 && !productsQuery.isPending ? (
                <p className="text-xs text-muted-foreground">
                  No active products found.{" "}
                  <Link href="/dashboard/products?new=1" className="font-medium text-primary hover:underline">
                    Create a product first
                  </Link>
                  .
                </p>
              ) : null}
            </FormField>

            <FormField label="Plan name" htmlFor="plan-name" error={errors.name?.message} required>
              <Input
                id="plan-name"
                placeholder="e.g. Pro Monthly"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Price" htmlFor="plan-amount" error={errors.amount?.message} required>
                <Input
                  id="plan-amount"
                  inputMode="decimal"
                  placeholder="2500.00"
                  aria-invalid={Boolean(errors.amount)}
                  {...register("amount")}
                />
              </FormField>
              <FormField label="Currency" htmlFor="plan-currency" error={errors.currency?.message} required>
                <Controller
                  control={control}
                  name="currency"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="plan-currency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map((currency) => (
                          <SelectItem key={currency} value={currency}>
                            {currency}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Billing interval" htmlFor="plan-interval" error={errors.interval?.message} required>
                <Controller
                  control={control}
                  name="interval"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="plan-interval">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {BILLING_INTERVALS.map((interval) => (
                          <SelectItem key={interval} value={interval}>
                            {STATUS_LABELS[interval] ?? interval}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField
                label="Every"
                htmlFor="plan-interval-count"
                error={errors.intervalCount?.message}
                hint="Use 3 months for a quarterly plan."
                required
              >
                <Input
                  id="plan-interval-count"
                  type="number"
                  min={1}
                  max={365}
                  aria-invalid={Boolean(errors.intervalCount)}
                  {...register("intervalCount")}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Trial days"
                htmlFor="plan-trial-days"
                error={errors.trialDays?.message}
                hint="Set to 0 for no trial."
                required
              >
                <Input
                  id="plan-trial-days"
                  type="number"
                  min={0}
                  max={365}
                  aria-invalid={Boolean(errors.trialDays)}
                  {...register("trialDays")}
                />
              </FormField>
              <FormField
                label="Setup fee"
                htmlFor="plan-setup-fee"
                error={errors.setupFee?.message}
                hint="Charged once on the first invoice. Set to 0 for none."
                required
              >
                <Input
                  id="plan-setup-fee"
                  inputMode="decimal"
                  placeholder="0.00"
                  aria-invalid={Boolean(errors.setupFee)}
                  {...register("setupFee")}
                />
              </FormField>
            </div>
          </SheetBody>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              {isEdit ? "Save changes" : "Create plan"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
