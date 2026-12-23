import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  loading?: boolean;
  tone?: "default" | "success" | "warning" | "danger" | "accent";
  className?: string;
}

const toneClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-zinc-100 text-zinc-600",
  success: "bg-emerald-50 text-emerald-600",
  warning: "bg-amber-50 text-amber-600",
  danger: "bg-red-50 text-red-600",
  accent: "bg-indigo-50 text-indigo-600",
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  loading,
  tone = "default",
  className,
}: StatCardProps) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {loading ? (
            <Skeleton className="mt-3 h-8 w-28" />
          ) : (
            <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums">
              {value}
            </p>
          )}
          {hint ? (
            <div className="mt-2 text-xs text-muted-foreground">{hint}</div>
          ) : null}
        </div>
        {icon ? (
          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4",
              toneClasses[tone],
            )}
          >
            {icon}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
