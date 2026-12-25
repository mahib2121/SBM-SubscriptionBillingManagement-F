import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type Tone = "success" | "danger" | "info" | "neutral" | "warning";

const TONE: Record<Tone, string> = {
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  neutral: "bg-muted text-muted-foreground",
  warning: "bg-warning-soft text-warning",
};

/** Centered single-message card for the public pages (invalid link, payment result, ...). */
export function PublicMessage({
  icon: Icon,
  tone = "neutral",
  title,
  children,
  actions,
  spin = false,
}: {
  icon: LucideIcon;
  tone?: Tone;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  spin?: boolean;
}) {
  return (
    <div className="mx-auto w-full max-w-md rounded-lg border bg-card px-6 py-10 text-center shadow-xs">
      <div className={cn("mx-auto flex size-12 items-center justify-center rounded-full", TONE[tone])}>
        <Icon className={cn("size-6", spin && "animate-spin")} aria-hidden />
      </div>
      <h1 className="mt-4 text-lg font-semibold tracking-tight">{title}</h1>
      {children && <div className="mt-2 text-sm text-muted-foreground">{children}</div>}
      {actions && <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">{actions}</div>}
    </div>
  );
}
