"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Building2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { PageLoading } from "@/components/shared/loading-state";
import { DesktopSidebar, SidebarContent } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { useAuth } from "@/providers/auth-provider";
import { useMerchant } from "@/providers/merchant-provider";

function FullPageLoader({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background">
      <div className="mb-6 flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
          L
        </span>
        <span className="text-lg font-semibold tracking-tight">Ledgerly</span>
      </div>
      <PageLoading label={label} />
    </div>
  );
}

function NoMerchantAccess({ workspaceInactive = false }: { workspaceInactive?: boolean }) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    await logout();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md p-7 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <Building2 className="size-5" />
        </div>
        <h1 className="mt-5 text-xl font-semibold tracking-tight">
          {workspaceInactive ? "No active merchant workspace" : "No merchant workspace yet"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          You are signed in as{" "}
          <span className="font-medium text-zinc-800">{user?.email}</span>,{" "}
          {workspaceInactive
            ? "but every merchant workspace you belong to is currently inactive. Ask a platform administrator to reactivate your workspace, then sign in again."
            : "but your account is not linked to a merchant. Ask a platform administrator to add you to a merchant workspace, then sign in again."}
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={handleLogout}
          loading={signingOut}
        >
          {!signingOut ? <LogOut /> : null}
          Sign out
        </Button>
      </Card>
    </div>
  );
}

export function DashboardGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { status, memberships, logout } = useAuth();
  const { merchantId, isReady, merchants } = useMerchant();
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);

  useEffect(() => {
    if (status !== "unauthenticated") return;

    // Clear any stale backend session cookies before redirecting. Otherwise the
    // Next.js proxy could see the stale cookie and bounce /login back here.
    let active = true;
    void logout().finally(() => {
      if (active) router.replace("/login");
    });

    return () => {
      active = false;
    };
  }, [logout, router, status]);

  if (status === "loading") return <FullPageLoader label="Restoring your session" />;
  if (status === "unauthenticated") return <FullPageLoader label="Redirecting to sign in" />;

  if (memberships.length === 0) return <NoMerchantAccess />;

  if (isReady && merchants.length === 0) {
    return <NoMerchantAccess workspaceInactive />;
  }

  if (!isReady || !merchantId) {
    return <FullPageLoader label="Preparing your workspace" />;
  }

  return (
    <div key={merchantId} className="min-h-screen bg-background">
      <DesktopSidebar />
      <Sheet open={mobileNavigationOpen} onOpenChange={setMobileNavigationOpen}>
        <SheetContent side="left" showCloseButton={false} className="w-[280px] max-w-[85vw] p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContent onNavigate={() => setMobileNavigationOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="lg:pl-64">
        <Topbar onOpenNavigation={() => setMobileNavigationOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
