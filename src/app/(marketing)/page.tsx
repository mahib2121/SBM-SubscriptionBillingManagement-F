import type { Metadata } from "next";

import { BillingCycle } from "@/features/marketing/components/billing-cycle";
import { Features } from "@/features/marketing/components/features";
import { Hero } from "@/features/marketing/components/hero";
import { Pricing } from "@/features/marketing/components/pricing";
import { Questions } from "@/features/marketing/components/questions";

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
      <Pricing />
      <Questions />
    </>
  );
}
