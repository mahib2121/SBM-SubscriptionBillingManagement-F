import type { Metadata } from "next";

import { NewSubscriptionForm } from "@/features/subscriptions/components/new-subscription-form";

export const metadata: Metadata = { title: "New subscription" };

export default function Page() {
  return <NewSubscriptionForm />;
}
