import type { Metadata } from "next";

import { PaymentCancelled } from "@/features/pay/components/payment-cancelled";

export const metadata: Metadata = { title: "Payment cancelled", robots: { index: false, follow: false } };

export default function PaymentCancelledPage() {
  return <PaymentCancelled />;
}
