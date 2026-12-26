"use client";

import { useMerchantLocale } from "@/features/merchant/hooks";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface DateTextProps {
  /** ISO UTC string from the API. */
  value: string | null | undefined;
  withTime?: boolean;
  /** Shown when value is empty. Default "–". */
  fallback?: React.ReactNode;
  className?: string;
}

/** A UTC date shown in the merchant's timezone (from GET /merchant), falling back to Asia/Dhaka. */
export function DateText({ value, withTime = false, fallback = "–", className }: DateTextProps) {
  const { timezone } = useMerchantLocale();
  if (!value) return <span className={className}>{fallback}</span>;
  return (
    <time dateTime={value} title={formatDate(value, timezone, true)} className={cn("whitespace-nowrap", className)}>
      {formatDate(value, timezone, withTime)}
    </time>
  );
}
