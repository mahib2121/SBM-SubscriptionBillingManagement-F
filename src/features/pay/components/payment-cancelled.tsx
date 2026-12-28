"use client";

import Link from "next/link";
import { ArrowLeft, CircleSlash, LayoutDashboard } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useLastPayToken } from "../last-token";
import { PublicMessage } from "./public-message";

/** Stripe's cancel URL (plan 6.2). Nothing was charged; offer a way back to the invoice or dashboard. */
export function PaymentCancelled() {
  const token = useLastPayToken();
  return (
    <PublicMessage
      icon={CircleSlash}
      title="Payment cancelled"
      actions={
        <>
          {token ? (
            <Button asChild>
              <Link href={`/pay/${encodeURIComponent(token)}`}>
                <ArrowLeft />
                Back to invoice
              </Link>
            </Button>
          ) : null}
          <Button asChild variant={token ? "outline" : "default"}>
            <Link href="/dashboard">
              <LayoutDashboard />
              Go to Dashboard
            </Link>
          </Button>
        </>
      }
    >
      No money was taken.{" "}
      {token
        ? "You can go back to the invoice and try again whenever you're ready."
        : "To try again, open the payment link from your invoice email or dashboard."}
    </PublicMessage>
  );
}
