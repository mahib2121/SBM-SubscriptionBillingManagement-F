import type { Metadata } from "next";
import {
  BenefitsSection,
  FeaturesSection,
  FinalCtaSection,
  HeroSection,
  HowItWorksSection,
  PricingSection,
} from "@/modules/marketing/components/home-sections";

export const metadata: Metadata = {
  title: {
    absolute: "Ledgerly — Subscription Billing",
  },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <BenefitsSection />
      <PricingSection />
      <FinalCtaSection />
    </>
  );
}
