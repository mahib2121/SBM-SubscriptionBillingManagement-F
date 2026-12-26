"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Building2, Check, ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMe } from "@/features/auth/hooks";
import { authKeys } from "@/lib/query-keys";
import { humanizeEnum } from "@/lib/format";
import { useMerchantStore } from "@/stores/merchant-store";

export function MerchantSwitcher() {
  const { data: me } = useMe();
  const merchantId = useMerchantStore((s) => s.merchantId);
  const setMerchant = useMerchantStore((s) => s.setMerchant);
  const qc = useQueryClient();
  const router = useRouter();

  const memberships = me?.memberships ?? [];
  const current = memberships.find((m) => m.merchant.id === merchantId);

  const switchTo = (id: string) => {
    const m = memberships.find((x) => x.merchant.id === id);
    if (!m || m.merchant.id === merchantId) return;
    setMerchant(m.merchant.id, m.role);
    // Drop every cached query so no data from the other merchant stays on screen,
    // but keep /auth/me so the shell does not flash a skeleton.
    const meData = qc.getQueryData(authKeys.me);
    qc.clear();
    if (meData) qc.setQueryData(authKeys.me, meData);
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 max-w-[14rem] min-w-0 shrink justify-between gap-2 px-2 sm:max-w-xs">
          <span className="flex min-w-0 items-center gap-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded bg-accent text-accent-foreground">
              <Building2 className="size-3.5" />
            </span>
            <span className="truncate text-sm font-medium">{current?.merchant.name ?? "Select business"}</span>
          </span>
          <ChevronsUpDown className="size-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Businesses</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {memberships.map((m) => (
          <DropdownMenuItem key={m.merchant.id} onSelect={() => switchTo(m.merchant.id)} className="gap-2">
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate">{m.merchant.name}</span>
              <span className="text-xs text-muted-foreground">{humanizeEnum(m.role)}</span>
            </span>
            {m.merchant.id === merchantId && <Check className="size-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
