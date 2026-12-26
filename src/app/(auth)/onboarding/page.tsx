import type { Metadata } from "next";

import { CreateMerchantForm } from "@/features/onboarding/components/create-merchant-form";

import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Set up your business" };

export default function OnboardingPage() {
  return (
    <AuthCard
      title="Set up your business"
      description="Tell us about the business you bill for. You can change these later in Settings."
    >
      <CreateMerchantForm />
    </AuthCard>
  );
}
