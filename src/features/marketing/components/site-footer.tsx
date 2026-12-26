import Link from "next/link";
import { Suspense } from "react";

import { NAV_LINKS } from "../sample-data";
import { AccountActions, GuestActions } from "./account-actions";
import { WaveWordmark } from "./wave-wordmark";

const linkClass =
  "rounded-sm text-sm transition-colors duration-150 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

/**
 * Closing call to action, the wavy wordmark and the site links. Always on the dark palette:
 * the `dark` class re-points the colour tokens, so it stays dark in the light theme too.
 */
export function SiteFooter() {
  return (
    <footer className="dark overflow-hidden border-t bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 pt-20 pb-8 sm:px-6 lg:pt-24">
        <div className="flex flex-col items-start gap-6 border-b pb-12 md:flex-row md:items-center md:justify-between">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Set up your first plan today.
          </h2>
          <Suspense fallback={<GuestActions variant="primary" />}>
            <AccountActions variant="primary" />
          </Suspense>
        </div>

        <WaveWordmark className="my-12 h-auto w-full overflow-visible sm:my-16" />

        <div className="grid gap-10 border-t pt-10 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-16">
          <p className="max-w-xs text-sm text-muted-foreground">
            Subscription billing for small businesses: plans, invoices, card
            payments and revenue.
          </p>
          <nav aria-label="Product" className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">Product</p>
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={`/${l.href}`} className={linkClass}>
                {l.label}
              </a>
            ))}
          </nav>
          <nav aria-label="Account" className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">Account</p>
            <Link href="/login" className={linkClass}>
              Log in
            </Link>
            <Link href="/register" className={linkClass}>
              Create account
            </Link>
            <Link href="/dashboard" className={linkClass}>
              Dashboard
            </Link>
          </nav>
        </div>

        <p className="mt-12 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Ledgerly
        </p>
      </div>
    </footer>
  );
}
