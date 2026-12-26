import type { Metadata } from "next";

import { BillingCycle } from "@/features/marketing/components/billing-cycle";
import { Closing } from "@/features/marketing/components/closing";
import { Features } from "@/features/marketing/components/features";
import { Hero } from "@/features/marketing/components/hero";
import { Questions } from "@/features/marketing/components/questions";
import { Teams } from "@/features/marketing/components/teams";

const description = "Ledgerly runs your subscription billing: plans, invoices, card payments and the revenue behind them.";

export const metadata: Metadata = {
  title: { absolute: "Ledgerly · Subscription billing for small businesses" },
  description,
  openGraph: { title: "Ledgerly", description, type: "website" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <BillingCycle />
      <Features />
      <Teams />
      <Questions />
      <Closing />
    </>
  );
}
