"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Archive, ArrowLeft, Layers, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailSkeleton } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { ResourceErrorState } from "@/components/shared/resource-error-state";
import { PermissionGate } from "@/components/shared/permission-gate";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatDate } from "@/lib/format/dates";
import { formatMoney } from "@/lib/format/money";
import { STATUS_LABELS } from "@/lib/constants";
import {
  useArchiveProduct,
  useProduct,
} from "@/modules/products/hooks/use-products";
import { ProductFormSheet } from "@/modules/products/components/product-form-sheet";

export function ProductDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const query = useProduct(id);
  const archiveMutation = useArchiveProduct();
  const [editOpen, setEditOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  if (query.isPending) return <DetailSkeleton />;

  if (query.isError || !query.data) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/products">
            <ArrowLeft />
            Products
          </Link>
        </Button>
        <div className="rounded-xl border bg-card">
          <ResourceErrorState
            error={query.error}
            resourceName="Product"
            onRetry={() => void query.refetch()}
          />
        </div>
      </div>
    );
  }

  const product = query.data;

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/dashboard/products">
          <ArrowLeft />
          Products
        </Link>
      </Button>

      <PageHeader
        title={product.name}
        description={product.description || "No description added for this product."}
        actions={
          <PermissionGate capability="products.manage">
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil />
              Edit
            </Button>
            {product.isActive ? (
              <Button variant="outline" onClick={() => setArchiveOpen(true)}>
                <Archive />
                Archive
              </Button>
            ) : null}
          </PermissionGate>
        }
      />

      {!product.isActive ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This product is archived. It stays visible on existing plans and subscriptions,
          but cannot be used for new plans.
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Plans using this product</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {product.plans && product.plans.length > 0 ? (
                <div className="divide-y rounded-lg border">
                  {product.plans.map((plan) => (
                    <Link
                      key={plan.id}
                      href={`/plans/${plan.id}`}
                      className="flex items-center justify-between gap-4 px-4 py-3 transition-colors first:rounded-t-lg last:rounded-b-lg hover:bg-zinc-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-900">
                          {plan.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatMoney(plan.amount, plan.currency)} · every{" "}
                          {plan.intervalCount > 1 ? `${plan.intervalCount} ` : ""}
                          {STATUS_LABELS[plan.interval]?.toLowerCase() ?? plan.interval.toLowerCase()}
                          {plan.intervalCount > 1 ? "s" : ""}
                        </p>
                      </div>
                      <StatusBadge status={plan.isActive ? "ACTIVE" : "ARCHIVED"} />
                    </Link>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Layers />}
                  title="No plans for this product yet"
                  description="Plans define pricing and billing intervals for a product."
                  action={
                    <Button size="sm" variant="outline" asChild>
                      <Link href="/plans">Go to plans</Link>
                    </Button>
                  }
                  className="py-8"
                />
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Product details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Status</span>
              <StatusBadge status={product.isActive ? "ACTIVE" : "ARCHIVED"} />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Created</span>
              <span>{formatDate(product.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Last updated</span>
              <span>{formatDate(product.updatedAt)}</span>
            </div>
            <div className="border-t pt-4">
              <p className="text-muted-foreground">Product ID</p>
              <p className="mt-1 break-all font-mono text-xs text-zinc-600">{product.id}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <ProductFormSheet open={editOpen} onOpenChange={setEditOpen} product={product} />
      <ConfirmDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title="Archive this product?"
        description={`${product.name} will no longer be available when creating new plans. Existing plans and subscriptions remain intact.`}
        confirmLabel="Archive product"
        destructive
        loading={archiveMutation.isPending}
        onConfirm={() => {
          archiveMutation.mutate(product.id, {
            onSettled: () => setArchiveOpen(false),
          });
        }}
      />
    </div>
  );
}
