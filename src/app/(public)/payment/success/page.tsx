import type { Metadata } from "next";

import { PaymentSuccess } from "@/features/pay/components/payment-success";

export const metadata: Metadata = { title: "Payment", robots: { index: false, follow: false } };

/** Stripe success URL: /payment/success?session_id=… (plan 6.2). The session id is not needed here. */
export default function PaymentSuccessPage() {
  return <PaymentSuccess />;
}
