import { Suspense } from "react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { REGISTER, REGISTER_MONTHS } from "../sample-data";
import { AccountActions, GuestActions } from "./account-actions";
import { HeroMotion } from "./hero-motion";
import { bdt } from "./product-pictures";

/** Six months of four customers: the question in the headline, answered at a glance. */
export function CustomerRegister() {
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
 * Futuristic blue & dark-blue invoice ticket pass for the register's overdue row:
 * what Meghna Clinic sees from its invoice link.
 */
export function PayPhone({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Invoice ticket for Meghna Clinic: BDT 4,025.00 due 8 Dec 2026, paid by card through Stripe."
      className={cn("ledgerly-ticket-wrapper", className)}
    >
      <div className="ledgerly-ticket" aria-hidden>
        <div className="ledgerly-ticket__main">
          <div className="ledgerly-ticket__content">
            <div className="mb-4 flex items-start justify-between gap-2">
              <div className="ledgerly-ticket__logo flex items-center gap-1.5 text-xs font-extrabold tracking-tight text-white">
                <svg viewBox="0 0 24 24" className="size-4">
                  <path
                    d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>LEDGERLY</span>
              </div>
              <span className="rounded-full border border-[#6e80f5]/70 bg-[#2336c9]/30 px-2 py-0.5 text-[9px] font-bold tracking-[0.16em] text-[#b4c0ff] uppercase">
                Overdue
              </span>
            </div>

            <p className="text-[10px] font-medium tracking-[0.14em] text-[#93abc4] uppercase">
              Amount due
            </p>
            <p className="ledgerly-ticket__title tabular mt-0.5 text-[1.6rem] leading-tight font-black tracking-tight">
              {bdt("4025.00")}
            </p>
            <p className="mt-1 mb-4 text-[11px] text-[#93abc4]">
              Meghna Clinic · POS Monthly
            </p>

            <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-[11px]">
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] tracking-[0.1em] text-[#93abc4] uppercase">
                  Invoice
                </span>
                <span className="font-mono text-[10px] font-bold text-[#f4f8fc]">
                  LDG-2026-0040
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] tracking-[0.1em] text-[#93abc4] uppercase">
                  Due date
                </span>
                <span className="font-bold text-[#f4f8fc]">8 Dec 2026</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] tracking-[0.1em] text-[#93abc4] uppercase">
                  Plan
                </span>
                <span className="tabular font-bold text-[#f4f8fc]">
                  {bdt("3500.00")}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] tracking-[0.1em] text-[#93abc4] uppercase">
                  VAT 15%
                </span>
                <span className="tabular font-bold text-[#f4f8fc]">
                  {bdt("525.00")}
                </span>
              </div>
            </div>
          </div>

          <div className="ledgerly-ticket__perforation">
            <div className="ledgerly-ticket__perf-line" />
          </div>
        </div>

        <div className="ledgerly-ticket__stub">
          <div className="flex flex-col gap-1">
            <div className="ledgerly-ticket__barcode" />
            <span className="font-mono text-[9px] tracking-[0.18em] text-[#93abc4]">
              LDG-0040-STRIPE
            </span>
          </div>
          <div className="text-right">
            <span className="block text-[9px] tracking-[0.12em] text-[#93abc4] uppercase">
              Due
            </span>
            <span className="tabular block text-2xl leading-none font-black text-[#6e80f5] drop-shadow-[0_0_12px_rgba(35,54,201,0.65)]">
              08
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section>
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
