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
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 bg-gradient-to-b from-background/55 via-background/20 to-transparent px-3 backdrop-blur-sm transition-colors duration-200 sm:px-5">
      <MobileNav sandboxAsOf={clock.data?.isSimulated ? clock.data.simulatedNow : null} />
      <div className="min-w-0 flex-1 lg:flex-none">
        <MerchantSwitcher />
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <div className="hidden lg:flex lg:items-center lg:gap-2">
          <SandboxBadge asOf={clock.data?.isSimulated ? clock.data.simulatedNow : null} />
        </div>
        <LedgerlyAiDrawer triggerClassName="whitespace-nowrap" />
        <div className="hidden lg:flex lg:items-center lg:gap-2">
          <DashboardNotifications />
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
