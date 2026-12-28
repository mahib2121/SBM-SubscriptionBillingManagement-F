"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { Brand } from "./brand";
import { NAV_ITEMS } from "./nav-items";

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="grid gap-0.5">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.match || pathname.startsWith(`${item.match}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-sidebar-foreground transition-all duration-200 ease-out hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
              active &&
                "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_0_0_0_1px_var(--border)]",
            )}
          >
            <Icon
              className={cn(
                "size-4 shrink-0 transition-colors duration-200",
                active
                  ? "text-foreground"
                  : "text-muted-foreground group-hover:text-foreground",
              )}
            />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="sticky top-2 m-2 mr-0 hidden h-[calc(100dvh-1rem)] w-56 shrink-0 flex-col rounded-xl border border-sidebar-border bg-sidebar shadow-[0_1px_2px_rgba(18,20,19,0.03),0_2px_8px_-4px_rgba(18,20,19,0.04)] transition-colors duration-200 lg:flex dark:shadow-[0_1px_2px_rgba(0,0,0,0.28),0_4px_14px_-6px_rgba(0,0,0,0.4)]">
      <div className="flex h-14 items-center px-4">
        <Brand />
      </div>
      <div className="flex-1 overflow-y-auto px-2.5 py-1.5">
        <SidebarNav />
      </div>
    </aside>
  );
}
