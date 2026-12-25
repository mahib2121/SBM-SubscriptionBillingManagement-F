"use client";

import Link from "next/link";
import { Archive, ArrowLeft, Pencil } from "lucide-react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DateText } from "@/components/shared/date-text";
import { DescriptionList, DetailRow } from "@/components/shared/description-list";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/page-skeleton";
import { RoleGate } from "@/components/shared/role-gate";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getApiError } from "@/lib/errors";
import { MERCHANT_ROLES } from "@/types/api";

import { useArchiveProduct, useProduct } from "../hooks";
import type { ProductDetail } from "../types";
import { EditProductDialog } from "./product-dialogs";

const BREADCRUMB_ROOT = { label: "Products", href: "/products" };

/**
 * Product detail. `plansSection` is rendered under the details (the route passes the
 * plans feature's ProductPlans so features don't import each other's components).
 */
export function ProductDetailView({ id, plansSection }: { id: string; plansSection?: React.ReactNode }) {
  const q = useProduct(id);

  if (q.isLoading) return <DetailSkeleton />;

  if (q.error || !q.data) {
    const notFound = getApiError(q.error).status === 404;
    return (
      <div className="grid gap-4">
        <PageHeader title="Product" breadcrumb={[BREADCRUMB_ROOT, { label: "Not found" }]} />
        <ErrorState
          title={notFound ? "Product not found" : "Could not load this product"}
          error={q.error}
          description={notFound ? "It may belong to another business, or the link is wrong." : undefined}
          onRetry={notFound ? undefined : () => q.refetch()}
        />
        {notFound && (
          <Button variant="outline" asChild className="justify-self-center">
            <Link href="/products">
              <ArrowLeft />
              Back to products
            </Link>
          </Button>
        )}
      </div>
    );
  }

  const product = q.data;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={product.name}
        breadcrumb={[BREADCRUMB_ROOT, { label: product.name }]}
        actions={
          <RoleGate allow={MERCHANT_ROLES}>
            <EditProductDialog
              product={product}
              trigger={
                <Button variant="outline">
                  <Pencil />
                  Edit
                </Button>
              }
            />
            {product.isActive && <ArchiveProductButton product={product} />}
          </RoleGate>
        }
      >
        <div>
          <StatusBadge status={product.isActive ? "ACTIVE" : "ARCHIVED"} />
        </div>
      </PageHeader>

      {!product.isActive && (
        <p className="rounded-md border bg-muted/40 px-3 py-2.5 text-sm text-muted-foreground">
          This product is archived. Its plans cannot get new subscriptions; existing subscriptions keep renewing.
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent>
          <DescriptionList columns={3}>
            <DetailRow label="Description" className="sm:col-span-2 lg:col-span-3">
              {product.description ? <span className="whitespace-pre-line">{product.description}</span> : null}
            </DetailRow>
            <DetailRow label="Plans">
              {product.plans.length} ({product.plans.filter((p) => p.isActive).length} active)
            </DetailRow>
            <DetailRow label="Created">
              <DateText value={product.createdAt} withTime />
            </DetailRow>
            <DetailRow label="Last updated">
              <DateText value={product.updatedAt} withTime />
            </DetailRow>
          </DescriptionList>
        </CardContent>
      </Card>

      {plansSection}
    </div>
  );
}

function ArchiveProductButton({ product }: { product: ProductDetail }) {
  const archive = useArchiveProduct(product.id);
  const activePlans = product.plans.filter((p) => p.isActive).length;
  const plansText =
    activePlans > 0
      ? ` Its ${activePlans} active plan${activePlans === 1 ? " is" : "s are"} archived too, so no new subscriptions can start.`
      : "";
  return (
    <ConfirmDialog
      trigger={
        <Button variant="outline">
          <Archive />
          Archive
        </Button>
      }
      title={`Archive "${product.name}"?`}
      description={`The product stops being sold.${plansText} Existing subscriptions keep renewing. This cannot be undone.`}
      destructive
      confirmLabel="Archive product"
      onConfirm={() => archive.mutateAsync()}
    />
  );
}
