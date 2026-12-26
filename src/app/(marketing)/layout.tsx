import { Suspense } from "react";

import { AccountActions, GuestActions } from "@/features/marketing/components/account-actions";
import { SiteFooter } from "@/features/marketing/components/site-footer";
import { SiteNav } from "@/features/marketing/components/site-nav";
import { SmoothScroll } from "@/providers/smooth-scroll";

/** Public marketing pages. Lenis smooth scrolling lives here only, never in the dashboard. */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <SmoothScroll />
      <SiteNav
        actions={
          <Suspense fallback={<GuestActions variant="nav" />}>
            <AccountActions variant="nav" />
          </Suspense>
        }
        mobileActions={
          <Suspense fallback={<GuestActions variant="nav" className="flex-col items-stretch" />}>
            <AccountActions variant="nav" className="flex-col items-stretch" />
          </Suspense>
        }
      />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
