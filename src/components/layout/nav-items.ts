import {
  Activity,
  CreditCard,
  FileText,
  LayoutDashboard,
  Layers,
  Package,
  Repeat,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Path prefix that marks this item active. */
  match: string;
}

/** Sidebar order from plan section 4. */
export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, match: "/dashboard" },
  { label: "Subscriptions", href: "/subscriptions", icon: Repeat, match: "/subscriptions" },
  { label: "Customers", href: "/customers", icon: Users, match: "/customers" },
  { label: "Invoices", href: "/invoices", icon: FileText, match: "/invoices" },
  { label: "Payments", href: "/payments", icon: CreditCard, match: "/payments" },
  { label: "Products", href: "/products", icon: Package, match: "/products" },
  { label: "Plans", href: "/plans", icon: Layers, match: "/plans" },
  { label: "Activity", href: "/activity", icon: Activity, match: "/activity" },
  { label: "Settings", href: "/settings/merchant", icon: Settings, match: "/settings" },
];

export const SETTINGS_TABS = [
  { label: "Merchant", href: "/settings/merchant" },
  { label: "Team", href: "/settings/team" },
  { label: "Simulation", href: "/settings/simulation" },
] as const;
