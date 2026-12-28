"use client";

import { useState } from "react";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useMe } from "@/features/auth/hooks";
import { DashboardNotifications } from "@/features/notifications/components/dashboard-notifications";

import { Brand } from "./brand";
import { SandboxBadge } from "./sandbox-badge";
import { SidebarNav } from "./sidebar";
import { UserMenu } from "./user-menu";

export function MobileNav({ sandboxAsOf }: { sandboxAsOf?: string | null }) {
  const [open, setOpen] = useState(false);
  const { data: me } = useMe();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0 lg:hidden" aria-label="Open menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-72 flex-col gap-0 p-0">
        <SheetHeader className="flex h-14 shrink-0 flex-row items-center justify-between border-b border-border px-4 py-0 pr-11">
          <SheetTitle asChild>
            <div>
              <Brand href="/" />
            </div>
          </SheetTitle>
          <SheetDescription className="sr-only">Main navigation</SheetDescription>
        </SheetHeader>

        {/* Sandbox alert on mobile lives inside the collapsible sidebar */}
        <div className="px-3 pt-2.5 empty:hidden">
          <SandboxBadge asOf={sandboxAsOf} />
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2">
          <SidebarNav onNavigate={() => setOpen(false)} />
        </div>

        {/* Mobile-only footer controls moved out of the top navbar */}
        <div className="mt-auto grid gap-3 border-t border-border bg-muted/30 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">Preferences</span>
            <div className="flex items-center gap-1">
              <DashboardNotifications />
              <ThemeToggle />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{me?.name ?? "Account"}</p>
              {me?.email && <p className="truncate text-xs text-muted-foreground">{me.email}</p>}
            </div>
            <UserMenu />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
