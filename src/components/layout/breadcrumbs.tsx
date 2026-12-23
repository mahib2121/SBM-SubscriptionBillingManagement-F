"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

const LABELS: Record<string, string> = {
  dashboard: "Overview",
  products: "Products",
  plans: "Plans",
  customers: "Customers",
  subscriptions: "Subscriptions",
  invoices: "Invoices",
  payments: "Payments",
  analytics: "Analytics",
  team: "Team",
  settings: "Settings",
  gateways: "Payment gateways",
  activity: "Activity",
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const crumbs: Array<{ label: string; href: string }> = [];
  let accumulated = "";
  for (const segment of segments) {
    accumulated += `/${segment}`;
    const known = LABELS[segment];
    if (known) {
      crumbs.push({ label: known, href: accumulated });
    } else {
      crumbs.push({ label: "Details", href: accumulated });
    }
  }

  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 md:block">
      <ol className="flex items-center gap-1.5 text-sm">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li key={`${crumb.href}-${index}`} className="flex min-w-0 items-center gap-1.5">
              {index > 0 ? (
                <ChevronRight className="size-3.5 shrink-0 text-zinc-300" />
              ) : null}
              {isLast ? (
                <span className="truncate font-medium text-zinc-900">{crumb.label}</span>
              ) : (
                <Link
                  href={crumb.href}
                  className="truncate text-muted-foreground transition-colors hover:text-foreground"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
