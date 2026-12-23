import type { Metadata } from "next";
import { HowItWorksPageContent } from "@/modules/marketing/components/how-it-works-page-content";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "See how Ledgerly takes you from creating a workspace to managing plans, customers, invoices and recurring revenue in four clear steps.",
};

export default function HowItWorksPage() {
  return <HowItWorksPageContent />;
}
