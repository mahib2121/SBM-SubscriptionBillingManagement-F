import { Badge } from "@/components/ui/badge";
import { humanizeEnum } from "@/lib/format";
import { cn } from "@/lib/utils";

type Tone = "success" | "danger" | "info" | "neutral" | "warning";

/**
 * One colour per status across subscriptions, invoices, payments, members and invitations.
 * Unknown values render neutral.
 */
const STATUS_TONE: Record<string, Tone> = {
  // green
  ACTIVE: "success",
  PAID: "success",
  SUCCEEDED: "success",
  ACCEPTED: "success",
  // red
  PAST_DUE: "danger",
  OVERDUE: "danger",
  FAILED: "danger",
  // blue
  TRIALING: "info",
  // grey
  PAUSED: "neutral",
  DRAFT: "neutral",
  VOID: "neutral",
  CANCELED: "neutral",
  EXPIRED: "neutral",
  REVOKED: "neutral",
  REFUNDED: "neutral",
  ARCHIVED: "neutral",
  INACTIVE: "neutral",
  // amber
  OPEN: "warning",
  PENDING: "warning",
  PARTIALLY_PAID: "warning",
};

const DOT: Record<Tone, string> = {
  success: "bg-success",
  danger: "bg-danger",
  info: "bg-info",
  neutral: "bg-muted-foreground/60",
  warning: "bg-warning",
};

export function statusTone(status: string): Tone {
  return STATUS_TONE[status?.toUpperCase()] ?? "neutral";
}

export interface StatusBadgeProps {
  status: string;
  /** Overrides the default humanized label ("PAST_DUE" → "Past due"). */
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const tone = statusTone(status);
  return (
    <Badge variant={tone} className={cn("gap-1.5", className)} data-status={status}>
      <span className={cn("size-1.5 rounded-full", DOT[tone])} aria-hidden />
      {label ?? humanizeEnum(status)}
    </Badge>
  );
}
