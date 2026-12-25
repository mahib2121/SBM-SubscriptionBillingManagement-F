"use client";

import type { UseFormReturn } from "react-hook-form";

import { FormDialog } from "@/components/shared/form-dialog";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { useCreateProduct, useUpdateProduct } from "../hooks";
import { productSchema, type ProductFormValues } from "../schemas";
import type { Product, UpdateProductInput } from "../types";

function ProductFields({ form }: { form: UseFormReturn<ProductFormValues> }) {
  return (
    <>
      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Name</FormLabel>
            <FormControl>
              <Input {...field} placeholder="Accounting Software" autoComplete="off" maxLength={200} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Description <span className="font-normal text-muted-foreground">(optional)</span>
            </FormLabel>
            <FormControl>
              <Textarea {...field} rows={3} maxLength={2000} placeholder="Cloud bookkeeping for small shops" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}

export function CreateProductDialog({ trigger }: { trigger: React.ReactNode }) {
  const create = useCreateProduct();
  return (
    <FormDialog
      trigger={trigger}
      title="New product"
      description="What you sell. Add prices to it as plans."
      schema={productSchema}
      defaultValues={{ name: "", description: "" }}
      submitLabel="Create product"
      successMessage="Product created"
      onSubmit={(v) => create.mutateAsync({ name: v.name, description: v.description || null })}
    >
      {(form) => <ProductFields form={form} />}
    </FormDialog>
  );
}

export function EditProductDialog({ product, trigger }: { product: Product; trigger: React.ReactNode }) {
  const update = useUpdateProduct(product.id);
  return (
    <FormDialog
      trigger={trigger}
      title="Edit product"
      schema={productSchema}
      defaultValues={{ name: product.name, description: product.description ?? "" }}
      successMessage="Product updated"
      onSubmit={async (v) => {
        // PATCH needs at least one field; send only what changed.
        const body: UpdateProductInput = {};
        if (v.name !== product.name) body.name = v.name;
        const description = v.description || null;
        if (description !== (product.description ?? null)) body.description = description;
        if (Object.keys(body).length === 0) return;
        await update.mutateAsync(body);
      }}
    >
      {(form) => <ProductFields form={form} />}
    </FormDialog>
  );
}
