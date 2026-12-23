"use client";

import { Menu } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { MerchantSwitcher } from "@/components/layout/merchant-switcher";
import { NotificationsMenu } from "@/components/layout/notifications";
import { UserMenu } from "@/components/layout/user-menu";

export function Topbar({ onOpenNavigation }: { onOpenNavigation: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center border-b bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="flex w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenNavigation}
            className="flex size-9 items-center justify-center rounded-lg border text-zinc-600 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="size-4" />
          </button>
          <Breadcrumbs />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <NotificationsMenu />
          <div className="hidden h-5 w-px bg-border sm:block" />
          <MerchantSwitcher />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
