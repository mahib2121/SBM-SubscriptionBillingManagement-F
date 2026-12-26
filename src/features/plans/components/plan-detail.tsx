"use client";

import Link from "next/link";
import { Archive, ArrowLeft, Pencil } from "lucide-react";

import { DateText } from "@/components/shared/date-text";
import { DescriptionList, DetailRow } from "@/components/shared/description-list";
import { ErrorState } from "@/components/shared/error-state";
import { Money } from "@/components/shared/money";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/page-skeleton";
import { RoleGate } from "@/components/shared/role-gate";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getApiError } from "@/lib/errors";
import { formatInterval } from "@/lib/format";
import { MERCHANT_ROLES } from "@/types/api";

import { usePlan } from "../hooks";
import { ArchivePlanDialog } from "./archive-plan-dialog";
import { EditPlanDialog } from "./plan-dialogs";
import { PlanPrice } from "./plan-price";

const BREADCRUMB_ROOT = { label: "Plans", href: "/plans" };

export function PlanDetailView({ id }: { id: string }) {
  const q = usePlan(id);

  if (q.isLoading) return <DetailSkeleton />;

  if (q.error || !q.data) {
    const notFound = getApiError(q.error).status === 404;
    return (
      <div className="grid gap-4">
        <PageHeader title="Plan" breadcrumb={[BREADCRUMB_ROOT, { label: "Not found" }]} />
        <ErrorState
          title={notFound ? "Plan not found" : "Could not load this plan"}
          error={q.error}
          description={notFound ? "It may belong to another business, or the link is wrong." : undefined}
          onRetry={notFound ? undefined : () => q.refetch()}
        />
        {notFound && (
          <Button variant="outline" asChild className="justify-self-center">
            <Link href="/plans">
              <ArrowLeft />
              Back to plans
            </Link>
          </Button>
        )}
      </div>
    );
  }

  const plan = q.data;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={plan.name}
        breadcrumb={[BREADCRUMB_ROOT, { label: plan.name }]}
        description={
          plan.product ? (
            <>
              Plan for{" "}
              <Link href={`/products/${plan.productId}`} className="text-foreground hover:text-primary hover:underline">
                {plan.product.name}
              </Link>
            </>
          ) : undefined
        }
        actions={
          <RoleGate allow={MERCHANT_ROLES}>
            <EditPlanDialog
              plan={plan}
              trigger={
                <Button variant="outline">
                  <Pencil />
                  Edit
                </Button>
              }
            />
            {plan.isActive && (
              <ArchivePlanDialog
                planId={plan.id}
                planName={plan.name}
                activeSubscriptions={plan.activeSubscriptions}
                trigger={
                  <Button variant="outline">
                    <Archive />
                    Archive
                  </Button>
                }
              />
            )}
          </RoleGate>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={plan.isActive ? "ACTIVE" : "ARCHIVED"} />
          {plan.product && !plan.product.isActive && (
            <StatusBadge status="ARCHIVED" label="Product archived" />
          )}
        </div>
      </PageHeader>

      {!plan.isActive && (
        <p className="rounded-md border bg-muted/40 px-3 py-2.5 text-sm text-muted-foreground">
          This plan is archived. New subscriptions cannot start on it; existing ones keep renewing.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Pricing</CardTitle>
            <CardDescription>Each subscription copies this price when it starts.</CardDescription>
          </CardHeader>
          <CardContent>
            <DescriptionList>
              <DetailRow label="Price">
                <PlanPrice plan={plan} />
              </DetailRow>
              <DetailRow label="Billing">{formatInterval(plan.intervalCount, plan.interval)}</DetailRow>
              <DetailRow label="Currency">{plan.currency}</DetailRow>
              <DetailRow label="Trial">{plan.trialDays > 0 ? `${plan.trialDays} days` : "No trial"}</DetailRow>
              <DetailRow label="Setup fee">
                <Money amount={plan.setupFee} currency={plan.currency} />
              </DetailRow>
              <DetailRow label="Product">
                {plan.product ? (
                  <Link href={`/products/${plan.productId}`} className="hover:text-primary hover:underline">
                    {plan.product.name}
                  </Link>
                ) : null}
              </DetailRow>
              <DetailRow label="Created">
                <DateText value={plan.createdAt} withTime />
              </DetailRow>
              <DetailRow label="Last updated">
                <DateText value={plan.updatedAt} withTime />
              </DetailRow>
            </DescriptionList>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active subscriptions</CardTitle>
            <CardDescription>Trialing, active, past due or paused.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-1">
            <p className="text-3xl font-semibold tabular">{plan.activeSubscriptions ?? 0}</p>
            <p className="text-sm text-muted-foreground">
              Editing or archiving this plan does not change these subscriptions.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
