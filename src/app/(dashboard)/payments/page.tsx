import type { Metadata } from "next";

import { PaymentList } from "@/features/payments/components/payment-list";

export const metadata: Metadata = { title: "Payments" };

export default function Page() {
  return <PaymentList />;
}
