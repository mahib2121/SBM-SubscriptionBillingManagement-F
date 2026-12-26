import Link from "next/link";

import { Button } from "@/components/ui/button";

/** Placeholder until the full home page (UI_REDESIGN.md, Phase 2). */
export default function HomePage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
        Know who renews, who paid and who owes you.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-muted-foreground">
        Ledgerly runs your subscription billing: plans, invoices, card payments and the revenue behind them.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/register">Create account</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/login">Log in</Link>
        </Button>
      </div>
    </section>
  );
}
