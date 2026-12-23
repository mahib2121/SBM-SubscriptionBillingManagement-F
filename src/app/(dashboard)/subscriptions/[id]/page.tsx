import type { Metadata } from "next";
import { SubscriptionDetail } from "@/modules/subscriptions/components/subscription-detail";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Subscription details" };

export default function SubscriptionDetailPage() {
  return (
    <RequirePermission capability="subscriptions.view">
      <SubscriptionDetail />
    </RequirePermission>
  );
}
