import type { Metadata } from "next";
import { PricingPageContent } from "@/modules/marketing/components/pricing-page-content";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, transparent pricing for Ledgerly. Start free and choose the plan that fits your subscription business.",
};

export default function PricingPage() {
  return <PricingPageContent />;
}
