"use client";

import { Plus } from "lucide-react";

import { columnHelper, DataTable, TableLink } from "@/components/shared/data-table";
import { DateText } from "@/components/shared/date-text";
import { RoleGate } from "@/components/shared/role-gate";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useProduct } from "@/features/products/hooks";
import { MERCHANT_ROLES } from "@/types/api";

import type { Plan } from "../types";
import { CreatePlanDialog } from "./plan-dialogs";
import { PlanPrice } from "./plan-price";

const col = columnHelper<Plan>();
const columns = col.columns([
  col.display({
    id: "name",
    header: "Plan",
    cell: ({ row }) => <TableLink href={`/plans/${row.original.id}`}>{row.original.name}</TableLink>,
  }),
  col.display({ id: "price", header: "Price", cell: ({ row }) => <PlanPrice plan={row.original} /> }),
  col.display({
    id: "trial",
    header: "Trial",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => (row.original.trialDays > 0 ? `${row.original.trialDays} days` : "None"),
  }),
  col.display({
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.isActive ? "ACTIVE" : "ARCHIVED"} />,
  }),
  col.display({
    id: "created",
    header: "Created",
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) => <DateText value={row.original.createdAt} />,
  }),
]);

/**
 * Plans of one product, from the `plans` array of GET /products/:id (archived included, newest first).
 * Shares the product query with the product detail page, so no extra request.
 */
export function ProductPlans({ productId }: { productId: string }) {
  const q = useProduct(productId);
  const product = q.data;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Plans</CardTitle>
        <CardDescription>Prices customers can subscribe to.</CardDescription>
        {product?.isActive && (
          <CardAction>
            <RoleGate allow={MERCHANT_ROLES}>
              <CreatePlanDialog
                product={{ id: product.id, name: product.name }}
                trigger={
                  <Button size="sm">
                    <Plus />
                    Add plan
                  </Button>
                }
              />
            </RoleGate>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={product?.plans}
          isLoading={q.isLoading}
          error={q.error}
          onRetry={() => q.refetch()}
          rowHref={(p) => `/plans/${p.id}`}
          itemLabel="plans"
          empty={{
            title: "No plans yet",
            description: product?.isActive
              ? "Add a plan to start selling this product."
              : "This product is archived, so new plans cannot be added.",
          }}
        />
      </CardContent>
    </Card>
  );
}
