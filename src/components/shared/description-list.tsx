import { cn } from "@/lib/utils";

export interface DescriptionListProps {
  children: React.ReactNode;
  /** Number of columns on wide screens. */
  columns?: 1 | 2 | 3;
  className?: string;
}

/** Key/value grid for detail pages. Use with DetailRow. */
export function DescriptionList({ children, columns = 2, className }: DescriptionListProps) {
  return (
    <dl
      className={cn(
        "grid gap-x-6 gap-y-4",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {children}
    </dl>
  );
}

export interface DetailRowProps {
  label: React.ReactNode;
  children?: React.ReactNode;
  /** Shown when children is null/undefined/"". Default "–". */
  fallback?: React.ReactNode;
  className?: string;
}

export function DetailRow({ label, children, fallback = "–", className }: DetailRowProps) {
  const empty = children === null || children === undefined || children === "";
  return (
    <div className={cn("grid min-w-0 gap-1", className)}>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-sm break-words">{empty ? <span className="text-muted-foreground">{fallback}</span> : children}</dd>
    </div>
  );
}
