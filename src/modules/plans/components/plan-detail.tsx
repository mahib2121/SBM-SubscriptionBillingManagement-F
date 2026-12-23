"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Archive, ArrowLeft, Package, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailSkeleton } from "@/components/shared/loading-state";
import { ResourceErrorState } from "@/components/shared/resource-error-state";
import { PermissionGate } from "@/components/shared/permission-gate";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatDate } from "@/lib/format/dates";
import { formatMoney } from "@/lib/format/money";
import { STATUS_LABELS } from "@/lib/constants";
import { useArchivePlan, usePlan } from "@/modules/plans/hooks/use-plans";
import { PlanFormSheet } from "@/modules/plans/components/plan-form-sheet";

export function PlanDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const query = usePlan(id);
  const archiveMutation = useArchivePlan();
  const [editOpen, setEditOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  if (query.isPending) return <DetailSkeleton />;

  if (query.isError || !query.data) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/plans">
            <ArrowLeft />
            Plans
          </Link>
        </Button>
        <div className="rounded-xl border bg-card">
          <ResourceErrorState
            error={query.error}
            resourceName="Plan"
            onRetry={() => void query.refetch()}
          />
        </div>
      </div>
    );
  }

  const plan = query.data;
  const interval = STATUS_LABELS[plan.interval]?.toLowerCase() ?? plan.interval.toLowerCase();
  const unit = plan.intervalCount === 1 ? interval : `${interval}s`;

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/plans">
          <ArrowLeft />
          Plans
        </Link>
      </Button>

      <PageHeader
        title={plan.name}
        description={`${formatMoney(plan.amount, plan.currency)} every ${plan.intervalCount > 1 ? `${plan.intervalCount} ` : ""}${unit}`}
        actions={
          <PermissionGate capability="plans.manage">
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil />
              Edit
            </Button>
            {plan.isActive ? (
              <Button variant="outline" onClick={() => setArchiveOpen(true)}>
                <Archive />
                Archive
              </Button>
            ) : null}
          </PermissionGate>
        }
      />

      {!plan.isActive ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This plan is archived and is not offered for new subscriptions. Existing
          subscriptions continue on their agreed terms.
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Pricing summary</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2">
                <div className="bg-card p-4">
                  <p className="text-xs font-medium text-muted-foreground">Recurring price</p>
                  <p className="mt-1.5 text-lg font-semibold text-zinc-950">
                    {formatMoney(plan.amount, plan.currency)}
                  </p>
                </div>
                <div className="bg-card p-4">
                  <p className="text-xs font-medium text-muted-foreground">Billing cadence</p>
                  <p className="mt-1.5 text-lg font-semibold text-zinc-950">
                    Every {plan.intervalCount > 1 ? `${plan.intervalCount} ` : ""}{unit}
                  </p>
                </div>
                <div className="bg-card p-4">
                  <p className="text-xs font-medium text-muted-foreground">Trial period</p>
                  <p className="mt-1.5 text-lg font-semibold text-zinc-950">
                    {plan.trialDays > 0 ? `${plan.trialDays} days` : "No trial"}
                  </p>
                </div>
                <div className="bg-card p-4">
                  <p className="text-xs font-medium text-muted-foreground">Setup fee</p>
                  <p className="mt-1.5 text-lg font-semibold text-zinc-950">
                    {formatMoney(plan.setupFee, plan.currency)}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                Plan price edits apply to new subscriptions only. Existing subscriptions
                keep the price and billing terms copied when they were created.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Product</CardTitle>
            </CardHeader>
            <CardContent className="pt-3">
              <Link
                href={`/dashboard/products/${plan.productId}`}
                className="flex items-center justify-between gap-3 rounded-lg border px-4 py-3 transition-colors hover:bg-zinc-50"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-zinc-900">
                  <Package className="size-4 text-muted-foreground" />
                  {plan.product?.name ?? "View product"}
                </span>
                <span className="text-xs text-muted-foreground">Open product →</span>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Plan details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Status</span>
              <StatusBadge status={plan.isActive ? "ACTIVE" : "ARCHIVED"} />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Currency</span>
              <span>{plan.currency}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Created</span>
              <span>{formatDate(plan.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Last updated</span>
              <span>{formatDate(plan.updatedAt)}</span>
            </div>
            <div className="border-t pt-4">
              <p className="text-muted-foreground">Plan ID</p>
              <p className="mt-1 break-all font-mono text-xs text-zinc-600">{plan.id}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <PlanFormSheet open={editOpen} onOpenChange={setEditOpen} plan={plan} />
      <ConfirmDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title="Archive this plan?"
        description={`${plan.name} will no longer be offered for new subscriptions. Existing subscriptions continue on their current terms.`}
        confirmLabel="Archive plan"
        destructive
        loading={archiveMutation.isPending}
        onConfirm={() => {
          archiveMutation.mutate(plan.id, {
            onSettled: () => setArchiveOpen(false),
          });
        }}
      />
    </div>
  );
}
