import type { Metadata } from "next";
import { FeaturesPageContent } from "@/modules/marketing/components/features-page-content";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore Ledgerly's subscription billing platform — products and plans, recurring subscriptions, invoices, payments, revenue analytics and team access.",
};

export default function FeaturesPage() {
  return <FeaturesPageContent />;
}
