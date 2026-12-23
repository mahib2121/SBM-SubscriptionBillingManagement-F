"use client";

import { Building2, Check, ChevronsUpDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMerchant } from "@/providers/merchant-provider";
import { ROLE_LABELS } from "@/lib/permissions/capabilities";

export function MerchantSwitcher() {
  const { membership, merchants, switchMerchant } = useMerchant();
  if (!membership) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex h-9 items-center gap-2 rounded-lg border bg-card px-2.5 text-sm font-medium text-zinc-800 shadow-xs transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          aria-label={`Switch merchant, currently ${membership.merchant.name}`}
        >
          <span className="flex size-5 items-center justify-center rounded bg-indigo-50 text-indigo-600">
            <Building2 className="size-3" />
          </span>
          <span className="hidden max-w-[140px] truncate sm:inline">
            {membership.merchant.name}
          </span>
          <ChevronsUpDown className="size-3.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Your merchants</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {merchants.map((item) => (
          <DropdownMenuCheckboxItem
            key={item.merchant.id}
            checked={item.merchant.id === membership.merchant.id}
            onCheckedChange={() => switchMerchant(item.merchant.id)}
            className="items-start py-2"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-900">
                {item.merchant.name}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {ROLE_LABELS[item.role] ?? item.role} · {item.merchant.slug}
              </p>
            </div>
            {item.merchant.id === membership.merchant.id ? (
              <Check className="mt-0.5 size-3.5 text-primary" />
            ) : null}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <p className="px-2 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
          Switching workspaces reloads all merchant data and clears cached records.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
