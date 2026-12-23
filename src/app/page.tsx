import {
  BenefitsSection,
  FeaturesSection,
  FinalCtaSection,
  HeroSection,
  HowItWorksSection,
  PricingSection,
} from "@/modules/marketing/components/home-sections";
import { PublicFooter } from "@/modules/marketing/components/public-footer";
import { PublicNavbar } from "@/modules/marketing/components/public-navbar";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicNavbar />
      <main className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <BenefitsSection />
        <PricingSection />
        <FinalCtaSection />
      </main>
      <PublicFooter />
    </div>
  );
}
