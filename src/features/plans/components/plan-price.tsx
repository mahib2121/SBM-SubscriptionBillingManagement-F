"use client";

import { Money } from "@/components/shared/money";
import { formatIntervalShort } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { Plan } from "../types";

/** "BDT 2,500.00 / month" */
export function PlanPrice({
  plan,
  className,
}: {
  plan: Pick<Plan, "amount" | "currency" | "interval" | "intervalCount">;
  className?: string;
}) {
  return (
    <span className={cn("whitespace-nowrap", className)}>
      <Money amount={plan.amount} currency={plan.currency} />{" "}
      <span className="text-muted-foreground">{formatIntervalShort(plan.intervalCount, plan.interval)}</span>
    </span>
  );
}
