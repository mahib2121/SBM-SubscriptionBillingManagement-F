import type { Metadata } from "next";
import { BenefitsPageContent } from "@/modules/marketing/components/benefits-page-content";

export const metadata: Metadata = {
  title: "Benefits",
  description:
    "Discover the key benefits of Ledgerly — never miss a renewal, collect payments faster, know your revenue numbers and grow with confidence.",
};

export default function BenefitsPage() {
  return <BenefitsPageContent />;
}
