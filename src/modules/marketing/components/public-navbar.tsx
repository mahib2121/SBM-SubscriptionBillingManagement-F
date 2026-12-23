"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import type { AuthUser } from "@/modules/auth/types/auth.types";
import {
  PUBLIC_NAV_LINKS,
  isPublicNavLinkActive,
} from "@/modules/marketing/navigation";

type AvatarUser = Pick<AuthUser, "name" | "email"> & {
  avatarUrl?: string | null;
  profileImage?: string | null;
  image?: string | null;
};

function getUserImageUrl(user: AvatarUser): string | null {
  const candidate = user.avatarUrl ?? user.profileImage ?? user.image ?? null;
  return typeof candidate === "string" && candidate.trim() ? candidate.trim() : null;
}

function getUserInitial(user: AvatarUser): string {
  const source = user.name?.trim() || user.email?.trim() || "U";
  return Array.from(source)[0]?.toUpperCase() ?? "U";
}

function UserAvatar({
  user,
  className,
}: {
  user: AvatarUser;
  className?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imageUrl = getUserImageUrl(user);
  const showImage = Boolean(imageUrl) && failedUrl !== imageUrl;

  if (showImage && imageUrl) {
    return (
      <span
        className={cn(
          "relative flex shrink-0 overflow-hidden rounded-full bg-zinc-900 ring-1 ring-zinc-200",
          className,
        )}
      >
        <Image
          src={imageUrl}
          alt=""
          width={40}
          height={40}
          unoptimized
          onError={() => setFailedUrl(imageUrl)}
          className="size-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold tracking-tight text-primary-foreground shadow-sm ring-1 ring-indigo-950/10",
        className,
      )}
    >
      {getUserInitial(user)}
    </span>
  );
}

function BrandLogo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white shadow-sm">
        L
      </span>
      <span className="text-[17px] font-semibold tracking-tight text-zinc-950">
        Ledgerly
      </span>
    </Link>
  );
}

export function PublicNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, status, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
      setMobileOpen(false);
      router.replace("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const isAuthenticated = status === "authenticated" && Boolean(user);
  const isLoading = status === "loading";

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <BrandLogo />

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {PUBLIC_NAV_LINKS.map((link) => {
            const isActive = isPublicNavLinkActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40",
                  isActive
                    ? "bg-indigo-50 font-semibold text-indigo-700 ring-1 ring-indigo-100 ring-inset hover:bg-indigo-100 hover:text-indigo-800"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {isLoading ? (
            <div
              aria-hidden="true"
              className="size-9 animate-pulse rounded-full bg-zinc-200/80"
            />
          ) : isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Open profile menu for ${user.name}`}
                  className="rounded-full outline-none transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2"
                >
                  <UserAvatar user={user} className="size-9" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex items-center gap-3 py-1">
                    <UserAvatar user={user} className="size-9 text-xs" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/dashboard">
                    <LayoutDashboard />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  disabled={signingOut}
                  className="cursor-pointer"
                  onSelect={(event) => {
                    event.preventDefault();
                    void handleLogout();
                  }}
                >
                  <LogOut />
                  {signingOut ? "Logging out..." : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Button asChild variant="ghost" className="h-10 px-4">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild className="h-10 px-4">
                <Link href="/signup">Get Started</Link>
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="flex size-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 outline-none transition-colors hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-ring/40 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-[320px] max-w-[88vw] p-0"
        >
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between border-b px-5">
              <BrandLogo onClick={() => setMobileOpen(false)} />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-md p-2 text-zinc-500 outline-none transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <X className="size-4" />
              </button>
            </div>

            <nav
              aria-label="Mobile navigation"
              className="flex-1 overflow-y-auto px-3 py-5 scrollbar-thin"
            >
              <div className="space-y-1">
                {PUBLIC_NAV_LINKS.map((link) => {
                  const isActive = isPublicNavLinkActive(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40",
                        isActive
                          ? "bg-indigo-50 font-semibold text-indigo-700 ring-1 ring-indigo-100 ring-inset"
                          : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950",
                      )}
                    >
                      <span>{link.label}</span>
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-indigo-600"
                        />
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </nav>

            <div className="border-t bg-zinc-50/60 p-4">
              {isLoading ? (
                <div aria-hidden="true" className="space-y-2">
                  <div className="h-16 animate-pulse rounded-xl bg-zinc-200/70" />
                  <div className="h-10 animate-pulse rounded-lg bg-zinc-200/70" />
                </div>
              ) : isAuthenticated && user ? (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3 rounded-xl border bg-white p-3">
                    <UserAvatar user={user} className="size-10" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full justify-start"
                  >
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                    >
                      <LayoutDashboard />
                      Dashboard
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
                    loading={signingOut}
                    disabled={signingOut}
                    onClick={() => void handleLogout()}
                  >
                    {!signingOut ? <LogOut /> : null}
                    {signingOut ? "Logging out..." : "Logout"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Button asChild variant="outline" size="lg" className="w-full">
                    <Link href="/login" onClick={() => setMobileOpen(false)}>
                      Login
                    </Link>
                  </Button>
                  <Button asChild size="lg" className="w-full">
                    <Link href="/signup" onClick={() => setMobileOpen(false)}>
                      Get Started
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
