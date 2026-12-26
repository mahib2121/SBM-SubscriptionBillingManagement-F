"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/errors";
import { formatMoney } from "@/lib/format";

import { payApi } from "../api";
import { saveLastPayToken } from "../last-token";

/** Plan 6.1 step 6: what to tell the customer when checkout fails. */
function checkoutErrorMessage(err: unknown): { message: string; refresh?: boolean } {
  const e = getApiError(err);
  if (e.isNetworkError) return { message: "Cannot reach the server. Check your connection and try again." };
  if (e.code === "PAYMENT_PROCESSING")
    return { message: "Your payment is being confirmed. Refresh in a minute.", refresh: true };
  if (e.status === 429 || e.code === "RATE_LIMITED") return { message: "Too many attempts. Try again shortly." };
  if (e.status === 502 || e.status === 503) return { message: "Online payment is unavailable right now. Try again later." };
  if (e.code === "INVOICE_NOT_PAYABLE" || e.code === "INVOICE_BALANCE_CHANGED")
    return { message: "This invoice changed since you opened it. Refresh to see the latest amount.", refresh: true };
  if (e.status === 404) return { message: "This payment link is not valid." };
  return { message: "We couldn't start the payment. Try again." };
}

export function PayButton({ token, amountDue, currency }: { token: string; amountDue: string; currency: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ message: string; refresh?: boolean } | null>(null);

  async function pay() {
    setPending(true);
    setError(null);
    saveLastPayToken(token);
    try {
      const { redirectUrl } = await payApi.checkout(token);
      // Leave `pending` on: the page is navigating to Stripe.
      window.location.href = redirectUrl;
    } catch (err) {
      setError(checkoutErrorMessage(err));
      setPending(false);
    }
  }

  return (
    <div className="grid gap-3">
      <Button size="lg" className="h-11 w-full text-base" onClick={pay} disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : <Lock />}
        {pending ? "Redirecting to secure checkout…" : `Pay ${formatMoney(amountDue, currency)}`}
      </Button>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <div className="grid gap-1">
            <p>{error.message}</p>
            {error.refresh && (
              <button type="button" className="w-fit font-medium underline underline-offset-4" onClick={() => router.refresh()}>
                Refresh
              </button>
            )}
          </div>
        </div>
      )}
      <p className="text-center text-xs text-muted-foreground">You&apos;ll be redirected to Stripe to complete the payment.</p>
    </div>
  );
}
