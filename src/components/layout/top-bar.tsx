"use client";

import { useSimulationClock } from "@/features/simulation/hooks";

import { LedgerlyAiDrawer } from "@/LedgerlyAI/LedgerlyAiDrawer";
import { DashboardNotifications } from "@/features/notifications/components/dashboard-notifications";
import { MerchantSwitcher } from "./merchant-switcher";
import { MobileNav } from "./mobile-nav";
import { SandboxBadge } from "./sandbox-badge";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { UserMenu } from "./user-menu";

export function TopBar() {
  // Skipped unless the merchant is a sandbox; errors (e.g. 404 before the endpoint ships) are ignored.
  const clock = useSimulationClock();
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-6">
      <MobileNav />
      <MerchantSwitcher />
      <div className="ml-auto flex items-center gap-2">
        <SandboxBadge asOf={clock.data?.isSimulated ? clock.data.simulatedNow : null} />
        <LedgerlyAiDrawer />
        <DashboardNotifications />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
