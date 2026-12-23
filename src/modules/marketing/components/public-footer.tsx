import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const productLinks = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Benefits", href: "/#benefits" },
  { label: "Pricing", href: "/#pricing" },
] as const;

const accountLinks = [
  { label: "Login", href: "/login" },
  { label: "Create account", href: "/signup" },
  { label: "Forgot password", href: "/forgot-password" },
  { label: "Dashboard", href: "/dashboard" },
] as const;

const COPYRIGHT_YEAR = 2026;

export function PublicFooter() {
  return (
    <footer className="border-t border-white/10 bg-zinc-950 text-zinc-400">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-12">
          <div className="max-w-md">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/50"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-500 text-sm font-bold text-white shadow-lg shadow-indigo-950/40">
                L
              </span>
              <span className="text-[17px] font-semibold tracking-tight text-white">
                Ledgerly
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              The subscription billing platform for modern SaaS teams. Manage
              products, plans, customers, invoices and recurring revenue from one
              focused workspace.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-400">
              <ShieldCheck className="size-3.5 text-indigo-300" />
              Multi-tenant workspaces with role-based access
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.14em] text-zinc-200 uppercase">
              Product
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-sm outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-400/50"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.14em] text-zinc-200 uppercase">
              Account
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-sm outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-400/50"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {COPYRIGHT_YEAR} Ledgerly. All rights reserved.</p>
          <p>Subscription billing, invoicing &amp; revenue management.</p>
        </div>
      </div>
    </footer>
  );
}
