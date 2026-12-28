"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  Download,
  FileText,
  LayoutDashboard,
  Loader2,
  MailCheck,
} from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/errors";
import { DEFAULT_TIMEZONE, formatDate, formatMoney } from "@/lib/format";

import { payApi } from "../api";
import { saveLastPayToken, useLastPayToken } from "../last-token";
import type { PayInvoice } from "../types";

const POLL_MS = 2_000;
const TIMEOUT_MS = 30_000;

type Phase =
  | { kind: "checking" }
  | { kind: "paid"; invoice: PayInvoice; payToken: string | null }
  | { kind: "confirming"; invoice: PayInvoice | null; payToken: string | null };

/**
 * Stripe returns to `/payment/success?session_id=cs_test_...`.
 * Verifies the Checkout Session directly with the backend (`POST /pay/verify-session`) so
 * the payment settles immediately without staying PENDING, and falls back to `GET /pay/:token`.
 */
export function PaymentSuccess() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id")?.trim() || null;
  const storedToken = useLastPayToken();
  const queryClient = useQueryClient();

  const [phase, setPhase] = useState<Phase>({ kind: "checking" });

  useEffect(() => {
    // Wait until sessionStorage hook has hydrated on the client unless sessionId is already in URL.
    if (!sessionId && storedToken === undefined) return;

    if (!sessionId && !storedToken) {
      setPhase({ kind: "confirming", invoice: null, payToken: null });
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const started = Date.now();
    let latestInvoice: PayInvoice | null = null;
    let resolvedToken: string | null = storedToken ?? null;

    const tick = async () => {
      try {
        const invoice = sessionId
          ? await payApi.verifySession(sessionId)
          : await payApi.get(resolvedToken!);

        if (cancelled) return;
        latestInvoice = invoice;

        if (invoice.payToken) {
          resolvedToken = invoice.payToken;
          saveLastPayToken(invoice.payToken);
        }

        if (invoice.status === "PAID") {
          setPhase({ kind: "paid", invoice, payToken: resolvedToken });
          void queryClient.invalidateQueries();
          return;
        }
      } catch (err) {
        if (cancelled) return;
        const status = getApiError(err).status;
        // If verify-session failed with 404/400 but we have a payToken, try reading by payToken once.
        if (sessionId && resolvedToken && (status === 404 || status === 400)) {
          try {
            const fallbackInv = await payApi.get(resolvedToken);
            if (cancelled) return;
            latestInvoice = fallbackInv;
            if (fallbackInv.status === "PAID") {
              setPhase({ kind: "paid", invoice: fallbackInv, payToken: resolvedToken });
              void queryClient.invalidateQueries();
              return;
            }
          } catch {
            /* fall through */
          }
        }
        if (!resolvedToken && (status === 404 || status === 400)) {
          setPhase({ kind: "confirming", invoice: latestInvoice, payToken: resolvedToken });
          return;
        }
      }

      if (Date.now() - started + POLL_MS > TIMEOUT_MS) {
        setPhase({ kind: "confirming", invoice: latestInvoice, payToken: resolvedToken });
        void queryClient.invalidateQueries();
        return;
      }
      timer = setTimeout(tick, POLL_MS);
    };

    void tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId, storedToken, queryClient]);

  if ((storedToken === undefined && !sessionId) || phase.kind === "checking") {
    return (
      <div className="mx-auto w-full max-w-lg rounded-xl border bg-card px-6 py-10 text-center shadow-xs sm:px-8">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-info-soft text-info">
          <Loader2 className="size-6 animate-spin" aria-hidden />
        </div>
        <h1 className="mt-4 text-lg font-semibold tracking-tight">Verifying your payment…</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Confirming your transaction with Stripe and updating your invoice. This only takes a moment.
        </p>
      </div>
    );
  }

  if (phase.kind === "paid") {
    const inv = phase.invoice;
    const tz = inv.merchant.timezone || DEFAULT_TIMEZONE;
    const payToken = phase.payToken ?? inv.payToken ?? null;
    const pdfHref = payToken ? `/api/v1/pay/${encodeURIComponent(payToken)}/pdf` : null;
    const billedTo = inv.billToCompany || inv.billToName;

    return (
      <article className="mx-auto w-full max-w-lg overflow-hidden rounded-xl border bg-card shadow-xs">
        {/* Top confirmation header */}
        <div className="border-b px-6 pt-7 pb-6 text-center sm:px-8">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="size-6" aria-hidden />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">Payment Successful</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Thank you. Your payment to <span className="font-medium text-foreground">{inv.merchant.name}</span> is
            confirmed.
          </p>

          {/* Amount paid hero box */}
          <div className="mt-5 flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3.5 text-left">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Amount paid</p>
              <p className="tabular mt-0.5 text-2xl font-semibold tracking-tight">
                {formatMoney(inv.total, inv.currency)}
              </p>
            </div>
            <StatusBadge status={inv.status} />
          </div>
        </div>

        {/* Structured receipt breakdown */}
        <dl className="grid gap-3 px-6 py-5 text-sm sm:px-8">
          {inv.number && (
            <ReceiptRow label="Invoice number">
              <span className="font-mono font-medium">{inv.number}</span>
            </ReceiptRow>
          )}
          <ReceiptRow label="Business">{inv.merchant.name}</ReceiptRow>
          {billedTo && <ReceiptRow label="Billed to">{billedTo}</ReceiptRow>}
          {inv.paidAt && <ReceiptRow label="Paid on">{formatDate(inv.paidAt, tz, true)}</ReceiptRow>}
          {inv.paymentReference && (
            <ReceiptRow label="Reference">
              <span className="font-mono text-xs">{inv.paymentReference}</span>
            </ReceiptRow>
          )}
        </dl>

        {/* Receipt email note */}
        <div className="mx-6 mb-5 flex items-center gap-2.5 rounded-lg border bg-muted/30 px-3.5 py-2.5 text-xs text-muted-foreground sm:mx-8">
          <MailCheck className="size-4 shrink-0 text-foreground/70" aria-hidden />
          <span>A payment receipt has been sent to the billing email address.</span>
        </div>

        {/* Actions footer with Go to Dashboard + Invoice + PDF */}
        <div className="flex flex-col gap-2.5 border-t bg-muted/20 px-6 py-4 sm:px-8">
          <Button asChild size="lg" className="w-full">
            <Link href="/dashboard">
              <LayoutDashboard />
              Go to Dashboard
            </Link>
          </Button>
          {payToken && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button asChild variant="outline" className="w-full">
                <Link href={`/pay/${encodeURIComponent(payToken)}`}>
                  <FileText />
                  View Invoice
                </Link>
              </Button>
              {pdfHref && (
                <Button asChild variant="outline" className="w-full">
                  <a href={pdfHref} download>
                    <Download />
                    Download PDF
                  </a>
                </Button>
              )}
            </div>
          )}
        </div>
      </article>
    );
  }

  // Fallback: confirming / delayed settlement state — still clean and includes Go to Dashboard!
  const fallbackToken = phase.payToken;
  return (
    <article className="mx-auto w-full max-w-lg overflow-hidden rounded-xl border bg-card shadow-xs">
      <div className="px-6 pt-8 pb-6 text-center sm:px-8">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-info-soft text-info">
          <Clock className="size-6" aria-hidden />
        </div>
        <h1 className="mt-4 text-xl font-semibold tracking-tight">Payment Received — Finalizing</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Thanks for your payment. Stripe is finalizing the confirmation and a receipt will arrive by email shortly.
          There is no need to pay again.
        </p>
      </div>

      <div className="flex flex-col gap-2.5 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:justify-center sm:px-8">
        <Button asChild className="w-full sm:w-auto">
          <Link href="/dashboard">
            <LayoutDashboard />
            Go to Dashboard
          </Link>
        </Button>
        {fallbackToken && (
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href={`/pay/${encodeURIComponent(fallbackToken)}`}>
              <FileText />
              View Invoice
            </Link>
          </Button>
        )}
      </div>
    </article>
  );
}

function ReceiptRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-right font-medium text-foreground">{children}</dd>
    </div>
  );
}
