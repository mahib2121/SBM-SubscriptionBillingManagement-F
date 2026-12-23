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
  productSchema,
  type ProductFormValues,
} from "@/modules/products/schemas/products.schemas";
import {
  useCreateProduct,
  useUpdateProduct,
} from "@/modules/products/hooks/use-products";
import type { Product } from "@/modules/products/types/products.types";

interface ProductFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
}

export function ProductFormSheet(props: ProductFormSheetProps) {
  if (!props.open) return null;
  return <ProductFormSheetContent {...props} />;
}

function ProductFormSheetContent({
  open,
  onOpenChange,
  product,
}: ProductFormSheetProps) {
  const isEdit = Boolean(product);
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const [formError, setFormError] = useState<string | null>(null);
  const pending = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
    },
  });

  async function onSubmit(values: ProductFormValues) {
    setFormError(null);
    const payload = {
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
    };
    try {
      if (product) {
        await updateMutation.mutateAsync({ id: product.id, payload });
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
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit product" : "New product"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update how this product appears across plans and invoices."
              : "Create the product you want to sell subscription plans for."}
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col" noValidate>
          <SheetBody className="space-y-5">
            <FormError message={formError} />
            <FormField
              label="Product name"
              htmlFor="product-name"
              error={errors.name?.message}
              required
            >
              <Input
                id="product-name"
                placeholder="e.g. Accounting Suite"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
            </FormField>
            <FormField
              label="Description"
              htmlFor="product-description"
              error={errors.description?.message}
              hint="Optional. A short explanation of what this product does."
            >
              <Textarea
                id="product-description"
                rows={5}
                placeholder="Describe the product your customers are subscribing to…"
                aria-invalid={Boolean(errors.description)}
                {...register("description")}
              />
            </FormField>
          </SheetBody>
          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              {isEdit ? "Save changes" : "Create product"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
