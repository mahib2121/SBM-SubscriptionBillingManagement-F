"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ChartNoAxesCombined,
  CreditCard,
  FileText,
  Layers,
  LayoutDashboard,
  Package,
  Repeat2,
  Settings,
  Users,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Capability } from "@/lib/permissions/capabilities";
import { usePermission } from "@/lib/permissions/use-permission";
import { useMerchant } from "@/providers/merchant-provider";
import { ROLE_LABELS } from "@/lib/permissions/capabilities";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  capability: Capability;
}

const primaryNav: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, capability: "dashboard.view" },
  { label: "Products", href: "/dashboard/products", icon: Package, capability: "products.view" },
  { label: "Plans", href: "/plans", icon: Layers, capability: "plans.view" },
  { label: "Customers", href: "/customers", icon: Users, capability: "customers.view" },
  { label: "Subscriptions", href: "/subscriptions", icon: Repeat2, capability: "subscriptions.view" },
  { label: "Invoices", href: "/invoices", icon: FileText, capability: "invoices.view" },
  { label: "Payments", href: "/payments", icon: CreditCard, capability: "payments.view" },
  { label: "Analytics", href: "/analytics", icon: ChartNoAxesCombined, capability: "analytics.view" },
];

const workspaceNav: NavItem[] = [
  { label: "Team", href: "/team", icon: UsersRound, capability: "team.manage" },
  { label: "Activity", href: "/activity", icon: Activity, capability: "activity.view" },
  { label: "Settings", href: "/settings", icon: Settings, capability: "settings.manage" },
  { label: "Payment gateways", href: "/settings/gateways", icon: WalletCards, capability: "gateways.manage" },
];

function isItemActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  if (href === "/settings") return pathname === "/settings";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40",
        active
          ? "bg-indigo-50 text-indigo-700"
          : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950",
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0",
          active ? "text-indigo-600" : "text-zinc-400 group-hover:text-zinc-600",
        )}
      />
      <span>{item.label}</span>
    </Link>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { can } = usePermission();
  const { membership } = useMerchant();

  const visiblePrimary = primaryNav.filter((item) => can(item.capability));
  const visibleWorkspace = workspaceNav.filter((item) => can(item.capability));

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b px-5">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white shadow-sm">
            L
          </span>
          <span className="text-[17px] font-semibold tracking-tight text-zinc-950">
            Ledgerly
          </span>
        </Link>
        {onNavigate ? (
          <button
            type="button"
            onClick={onNavigate}
            className="rounded-md p-1.5 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-5 scrollbar-thin">
        <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.12em] text-zinc-400 uppercase">
          Billing
        </p>
        <div className="space-y-0.5">
          {visiblePrimary.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={isItemActive(pathname, item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        {visibleWorkspace.length > 0 ? (
          <>
            <p className="mt-7 mb-2 px-3 text-[11px] font-semibold tracking-[0.12em] text-zinc-400 uppercase">
              Workspace
            </p>
            <div className="space-y-0.5">
              {visibleWorkspace.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  active={isItemActive(pathname, item.href)}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </>
        ) : null}
      </nav>

      <div className="border-t p-4">
        <div className="rounded-lg border bg-zinc-50/70 px-3 py-3">
          <p className="truncate text-xs font-medium text-zinc-800">
            {membership?.merchant.name ?? "Workspace"}
          </p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="text-[11px] text-muted-foreground">
              {membership?.role ? ROLE_LABELS[membership.role] : "Member"} access
            </p>
            <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DesktopSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-sidebar lg:block">
      <SidebarContent />
    </aside>
  );
}
