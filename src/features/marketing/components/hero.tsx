import { Suspense } from "react";

import { Button } from "@/components/ui/button";

import { AccountActions, GuestActions } from "./account-actions";
import { HeroMotion } from "./hero-motion";
import { InvoicePaper, MrrStrip } from "./product-pictures";

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-20 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:min-h-[calc(100svh-4rem)] lg:gap-14 lg:py-16">
      <div>
        <h1 className="max-w-[22ch] text-4xl font-medium tracking-tight text-balance sm:text-5xl sm:leading-[1.08] lg:max-w-none">
          Know who renews, who paid and who owes you.
        </h1>
        <p className="mt-6 max-w-[52ch] text-lg text-muted-foreground">
          Ledgerly runs your subscription billing: plans, invoices, card
          payments and the revenue behind them.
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
      <HeroMotion className="mx-auto w-full max-w-lg lg:mx-0 lg:max-w-none">
        <InvoicePaper status="PAID" footer={<MrrStrip />} />
      </HeroMotion>
    </section>
  );
}
