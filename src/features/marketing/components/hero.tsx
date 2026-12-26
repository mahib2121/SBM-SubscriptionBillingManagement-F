import { Suspense } from "react";

import { Button } from "@/components/ui/button";

import { AccountActions, GuestActions } from "./account-actions";
import { InvoicePaper, MrrCard } from "./product-pictures";

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-20 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:pt-24 lg:pb-28">
      <div>
        <h1 className="max-w-[18ch] text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
          Know who renews, who paid and who owes you.
        </h1>
        <p className="mt-6 max-w-[52ch] text-lg text-muted-foreground">
          Ledgerly runs your subscription billing: plans, invoices, card payments and the revenue behind them.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Suspense fallback={<GuestActions variant="primary" />}>
            <AccountActions variant="primary" />
          </Suspense>
          <Button asChild size="lg" variant="outline">
            <a href="#how-it-works">See how it works</a>
          </Button>
        </div>
      </div>
      <div data-hero-visual className="relative grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_13rem]">
        <div data-hero-invoice>
          <InvoicePaper status="PAID" />
        </div>
        <div data-hero-mrr>
          <MrrCard />
        </div>
      </div>
    </section>
  );
}
