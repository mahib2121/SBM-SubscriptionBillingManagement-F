"use client";

import { FlaskConical } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useMerchant } from "@/features/merchant/hooks";
import { formatDate } from "@/lib/format";

export interface SandboxBadgeProps {
  /** Simulated "now" (ISO). The simulation feature can pass this once GET /simulation/clock exists. */
  asOf?: string | null;
}

/** Shown in the top bar when merchant.isSandbox is true (plan section 4). */
export function SandboxBadge({ asOf }: SandboxBadgeProps) {
  const { data: merchant } = useMerchant();
  if (!merchant?.isSandbox) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant="warning" className="gap-1.5">
          <FlaskConical />
          Sandbox
          {asOf && <span className="hidden font-normal sm:inline">· {formatDate(asOf, merchant.timezone)}</span>}
        </Badge>
      </TooltipTrigger>
      <TooltipContent>
        {asOf
          ? `Simulated date ${formatDate(asOf, merchant.timezone, true)}`
          : "Sandbox business: the simulation clock is available in Settings."}
      </TooltipContent>
    </Tooltip>
  );
}
