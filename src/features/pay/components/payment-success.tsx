"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/errors";
import { DEFAULT_TIMEZONE, formatDate, formatMoney } from "@/lib/format";

import { payApi } from "../api";
import { useLastPayToken } from "../last-token";
import type { PayInvoice } from "../types";
import { PublicMessage } from "./public-message";

const POLL_MS = 2_000;
const TIMEOUT_MS = 30_000;

type Phase = { kind: "checking" } | { kind: "paid"; invoice: PayInvoice } | { kind: "confirming" };

/**
 * Stripe returns here before the webhook may have landed (plan 6.2). Poll GET /pay/:token every
 * 2 s for up to 30 s. This page only reads status; it never marks anything paid.
 */
export function PaymentSuccess() {
  const token = useLastPayToken();
  const [phase, setPhase] = useState<Phase>({ kind: "checking" });

  useEffect(() => {
    if (!token) return; // undefined = not hydrated yet; null = handled at render time.
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const started = Date.now();

    const tick = async () => {
      try {
        const invoice = await payApi.get(token);
        if (cancelled) return;
        if (invoice.status === "PAID") {
          setPhase({ kind: "paid", invoice });
          return;
        }
      } catch (err) {
        if (cancelled) return;
        // Unknown token or the endpoint isn't deployed: polling won't help.
        const status = getApiError(err).status;
        if (status === 404 || status === 400) {
          setPhase({ kind: "confirming" });
          return;
        }
      }
      if (Date.now() - started + POLL_MS > TIMEOUT_MS) {
        setPhase({ kind: "confirming" });
        return;
      }
      timer = setTimeout(tick, POLL_MS);
    };

    void tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [token]);

  const backLink = token ? (
    <Button asChild variant="outline">
      <Link href={`/pay/${encodeURIComponent(token)}`}>View invoice</Link>
    </Button>
  ) : null;

  if (token === undefined || (token && phase.kind === "checking")) {
    return (
      <PublicMessage icon={Loader2} spin tone="info" title="Confirming your payment…">
        This usually takes a few seconds. Please keep this page open.
      </PublicMessage>
    );
  }

  if (phase.kind === "paid") {
    const inv = phase.invoice;
    const tz = inv.merchant.timezone || DEFAULT_TIMEZONE;
    return (
      <PublicMessage icon={CheckCircle2} tone="success" title="Payment received" actions={backLink}>
        <p>
          Thank you. Invoice {inv.number ? `${inv.number} ` : ""}from {inv.merchant.name} is paid in full (
          {formatMoney(inv.total, inv.currency)}){inv.paidAt ? ` on ${formatDate(inv.paidAt, tz)}` : ""}.
        </p>
        <p className="mt-1">A receipt is on its way to your email.</p>
      </PublicMessage>
    );
  }

  return (
    <PublicMessage icon={MailCheck} tone="info" title="Payment is being confirmed" actions={backLink}>
      Thanks for your payment. It can take a few minutes to confirm, and you&apos;ll get a receipt by email once it
      has. There&apos;s no need to pay again.
    </PublicMessage>
  );
}
