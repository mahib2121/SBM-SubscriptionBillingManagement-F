import { Suspense } from "react";
import type { Metadata } from "next";

import { Skeleton } from "@/components/ui/skeleton";
import { PaymentSuccess } from "@/features/pay/components/payment-success";

export const metadata: Metadata = { title: "Payment Successful", robots: { index: false, follow: false } };

function PaymentSuccessFallback() {
  return (
    <div className="mx-auto grid w-full max-w-lg gap-4 rounded-xl border bg-card p-6 shadow-xs sm:p-8" aria-busy>
      <Skeleton className="mx-auto size-12 rounded-full" />
      <Skeleton className="mx-auto h-6 w-48" />
      <Skeleton className="mx-auto h-4 w-64" />
      <Skeleton className="mt-2 h-24 w-full rounded-lg" />
      <Skeleton className="h-28 w-full rounded-lg" />
      <Skeleton className="h-10 w-full rounded-md" />
    </div>
  );
}

/** Stripe success URL: /payment/success?session_id=… (plan 6.2). */
export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentSuccessFallback />}>
      <PaymentSuccess />
    </Suspense>
  );
}
