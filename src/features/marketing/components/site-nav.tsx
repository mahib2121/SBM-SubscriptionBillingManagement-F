"use client";

import { Menu } from "lucide-react";
import { useEffect, useState } from "react";

import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { LedgerlyAiDrawer } from "@/LedgerlyAI/LedgerlyAiDrawer";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { NAV_LINKS } from "../sample-data";

/** Sticky 64px nav. The bottom border appears once the page has scrolled. */
export function SiteNav({
  actions,
  mobileActions,
}: {
  actions: React.ReactNode;
  mobileActions: React.ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-[#2336C9] text-white transition-all duration-200",
        scrolled
          ? "border-white/15 shadow-sm"
          : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Brand
          href="/"
          showMark={false}
          className="text-xl font-bold tracking-tight text-white hover:text-white/95 sm:text-[1.4rem]"
        />
        <nav
          aria-label="Sections"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-white/85 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:ring-[3px] focus-visible:ring-white/50 focus-visible:outline-none"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LedgerlyAiDrawer
            mode="public"
            triggerClassName="whitespace-nowrap border-[#11142a]/15 bg-[#ffe14a] px-2.5 text-xs font-semibold text-[#11142a] hover:bg-[#f5d536] hover:text-[#11142a] [&_svg]:text-[#11142a] sm:px-3.5 sm:text-sm"
          />
          <div className="hidden text-white sm:block [&_button]:text-white [&_button]:hover:bg-white/15 [&_button]:hover:text-white">
            <ThemeToggle />
          </div>
          <div className="hidden md:block [&_a[href='/dashboard']]:bg-white [&_a[href='/dashboard']]:text-[#2336C9] [&_a[href='/dashboard']]:hover:bg-white/90 [&_a[href='/login']]:text-white [&_a[href='/login']]:hover:bg-white/15 [&_a[href='/login']]:hover:text-white [&_a[href='/register']]:bg-white [&_a[href='/register']]:text-[#2336C9] [&_a[href='/register']]:hover:bg-white/90">
            {actions}
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 text-white hover:bg-white/15 hover:text-white md:hidden"
                aria-label="Open menu"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>Ledgerly</SheetTitle>
              </SheetHeader>
              <nav aria-label="Sections" className="flex flex-col px-4">
                {NAV_LINKS.map((l) => (
                  <SheetClose asChild key={l.href}>
                    <a
                      href={l.href}
                      className="rounded-md py-3 text-base transition-colors duration-150 hover:text-primary"
                    >
                      {l.label}
                    </a>
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-4 flex items-center justify-between border-t px-4 pt-4 sm:hidden">
                <span className="text-sm text-muted-foreground">Theme</span>
                <ThemeToggle />
              </div>
              <div className="mt-4 border-t px-4 pt-4">{mobileActions}</div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
