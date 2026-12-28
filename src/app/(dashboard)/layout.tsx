import { Suspense } from "react";

import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { MerchantGate } from "@/providers/merchant-gate";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <MerchantGate>
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="mx-auto w-full max-w-7xl flex-1 px-3 pt-2 pb-5 sm:px-5">
            {/* Pages read URL params (useSearchParams), which needs a Suspense boundary. */}
            <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
          </main>
        </div>
      </div>
    </MerchantGate>
  );
}
