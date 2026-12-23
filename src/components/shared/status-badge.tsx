import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS } from "@/lib/constants";

type BadgeVariant =
  | "default"
  | "secondary"
  | "outline"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "muted"
  | "violet";

const STATUS_VARIANTS: Record<string, BadgeVariant> = {
  TRIALING: "info",
  ACTIVE: "success",
  PAST_DUE: "warning",
  PAUSED: "muted",
  CANCELED: "muted",
  EXPIRED: "muted",
  DRAFT: "muted",
  OPEN: "info",
  PARTIALLY_PAID: "violet",
  PAID: "success",
  OVERDUE: "danger",
  VOID: "muted",
  PENDING: "warning",
  SUCCEEDED: "success",
  FAILED: "danger",
  REFUNDED: "violet",
  OWNER: "violet",
  ADMIN: "info",
  FINANCE: "success",
  VIEWER: "muted",
};

export function StatusBadge({ status }: { status: string }) {
  const variant = STATUS_VARIANTS[status] ?? "outline";
  return (
    <Badge variant={variant}>
      <span
        className="size-1.5 rounded-full bg-current opacity-70"
        aria-hidden="true"
      />
      {STATUS_LABELS[status] ?? status}
    </Badge>
  );
}
