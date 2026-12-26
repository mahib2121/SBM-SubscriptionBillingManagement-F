import { Lock } from "lucide-react";
import { Suspense } from "react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { REGISTER, REGISTER_MONTHS } from "../sample-data";
import { AccountActions, GuestActions } from "./account-actions";
import { HeroMotion } from "./hero-motion";
import { bdt } from "./product-pictures";

/** Six months of four customers: the question in the headline, answered at a glance. */
function CustomerRegister() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/50 px-4 py-3 sm:px-6">
        <p className="flex items-center gap-2 text-sm font-medium">
          <span aria-hidden className="size-2 rounded-full bg-primary" />
          Customer register, Jul to Dec 2026
        </p>
        <p className="text-sm text-muted-foreground">Sample data</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[46rem] text-sm">
          <thead className="text-left text-muted-foreground">
            <tr className="border-b">
              <th scope="col" className="px-4 py-3 font-medium sm:px-6">
                Customer
              </th>
              {REGISTER_MONTHS.map((m) => (
                <th key={m} scope="col" className="px-2 py-3 text-center font-medium">
                  {m}
                </th>
              ))}
              <th scope="col" className="px-4 py-3 text-right font-medium sm:px-6">
                Owes
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {REGISTER.map((row) => {
              const owes = Number(row.owes) > 0;
              const overdue = row.months.includes("OVERDUE");
              return (
                <tr key={row.customer}>
                  <th scope="row" className="px-4 py-3.5 text-left font-normal sm:px-6">
                    <span className="block font-medium">{row.customer}</span>
                    <span className="block text-muted-foreground">{row.plan}</span>
                  </th>
                  {row.months.map((status, i) => (
                    <td key={REGISTER_MONTHS[i]} className="px-2 py-3.5 text-center">
                      {status ? (
                        <StatusBadge status={status} />
                      ) : (
                        <span className="text-muted-foreground">
                          <span aria-hidden>–</span>
                          <span className="sr-only">Not a customer yet</span>
                        </span>
                      )}
                    </td>
                  ))}
                  <td
                    className={cn(
                      "tabular px-4 py-3.5 text-right whitespace-nowrap sm:px-6",
                      !owes && "text-muted-foreground",
                      owes && "font-medium",
                      overdue && "text-danger",
                    )}
                  >
                    {bdt(row.owes)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * A phone showing the hosted pay page (same layout as features/pay) for the register's overdue
 * row: what Meghna Clinic sees when it opens the invoice link. A picture, so its contents are hidden.
 */
function PayPhone({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="The pay page Meghna Clinic opens from its invoice link: BDT 4,025.00 due, paid by card through Stripe."
      className={cn(
        "rounded-[2.5rem] border bg-muted p-2 shadow-lg ring-1 ring-foreground/5",
        className,
      )}
    >
      <div aria-hidden className="overflow-hidden rounded-[2rem] border bg-card text-card-foreground">
        <div className="flex justify-center pt-2.5">
          <span className="h-1.5 w-16 rounded-full bg-muted" />
        </div>
        <div className="flex items-center gap-2.5 border-b px-4 pt-3 pb-3.5">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
            A
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">Acme Software</span>
            <span className="block font-mono text-xs text-muted-foreground">LDG-2026-0040</span>
          </span>
          <StatusBadge status="OVERDUE" />
        </div>
        <div className="px-4 py-4">
          <p className="text-xs text-muted-foreground">Amount due</p>
          <p className="tabular mt-1 text-2xl font-semibold tracking-tight">{bdt("4025.00")}</p>
          <p className="mt-1 text-xs text-muted-foreground">Meghna Clinic, due 8 Dec 2026</p>
        </div>
        <div className="space-y-1.5 border-t px-4 py-3.5 text-xs">
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">POS Monthly, December</span>
            <span className="tabular">{bdt("3500.00")}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">VAT 15%</span>
            <span className="tabular">{bdt("525.00")}</span>
          </div>
        </div>
        <div className="border-t bg-muted/30 px-4 pt-4 pb-5">
          <span className="flex h-10 items-center justify-center gap-1.5 rounded-md bg-primary text-sm font-medium text-primary-foreground">
            <Lock className="size-3.5" />
            Pay {bdt("4025.00")}
          </span>
          <p className="mt-2.5 text-center text-[11px] leading-4 text-muted-foreground">
            You&apos;ll be redirected to Stripe to complete the payment.
          </p>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="border-b">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:gap-14 lg:pb-24">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.06] lg:col-span-7 lg:text-[3.5rem]">
            Know who renews, who paid and who owes you.
          </h1>
          <div className="lg:col-span-5 lg:pb-1.5">
            <p className="max-w-[48ch] text-lg text-pretty text-muted-foreground">
              Ledgerly runs your subscription billing: plans, invoices, card
              payments and the revenue behind them.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Suspense fallback={<GuestActions variant="primary" />}>
                <AccountActions variant="primary" />
              </Suspense>
              <Button asChild size="lg" variant="ghost">
                <a href="#how-it-works">See how it works</a>
              </Button>
            </div>
          </div>
        </div>
        <HeroMotion className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:gap-8">
          <CustomerRegister />
          <PayPhone className="mx-auto w-full max-w-[17.5rem] lg:-my-6" />
        </HeroMotion>
      </div>
    </section>
  );
}
