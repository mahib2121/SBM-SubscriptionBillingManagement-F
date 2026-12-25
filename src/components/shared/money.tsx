"use client";

import { useMerchantLocale } from "@/features/merchant/hooks";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Money as MoneyValue } from "@/types/api";

export interface MoneyProps {
  /** String from the API, e.g. "2875.00". Never a float. */
  amount: MoneyValue | null | undefined;
  /** ISO code. Defaults to the merchant's defaultCurrency. */
  currency?: string | null;
  className?: string;
}

/** Renders "BDT 2,875.00" / "$25.00" with tabular numbers. */
export function Money({ amount, currency, className }: MoneyProps) {
  const locale = useMerchantLocale();
  return <span className={cn("tabular whitespace-nowrap", className)}>{formatMoney(amount, currency || locale.currency)}</span>;
}
