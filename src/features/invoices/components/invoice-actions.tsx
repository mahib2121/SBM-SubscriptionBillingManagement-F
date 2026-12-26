"use client";

import { useState } from "react";
import { Ban, Download, ExternalLink, Link2, Loader2, Mail } from "lucide-react";

import { ConfirmDialog, CopyButton, RoleGate } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MerchantRole } from "@/types/api";

import { useCreatePayLink, useDownloadInvoicePdf, useSendInvoice, useVoidInvoice } from "../hooks";
import type { Invoice } from "../types";
import { payPageUrl, payState, pdfState, sendState, voidState } from "../utils";
import { RecordPaymentDialog } from "./record-payment-dialog";

/** POST /invoices/:id/send, /void, /pay-link and payments are OWNER, ADMIN (both roles today). */
const BILLING_ROLES: readonly MerchantRole[] = ["OWNER", "ADMIN"];

function LinkBox({ label, url, openLabel }: { label: string; url: string; openLabel: string }) {
  return (
    <div className="grid gap-1.5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex gap-2">
        <Input readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="min-w-0 flex-1 text-xs" aria-label={label} />
        <CopyButton value={url} successMessage="Link copied" />
        <Button variant="outline" size="icon-sm" asChild>
          <a href={url} target="_blank" rel="noopener noreferrer" aria-label={openLabel}>
            <ExternalLink />
          </a>
        </Button>
      </div>
    </div>
  );
}

export function InvoiceActions({ invoice }: { invoice: Invoice }) {
  const send = useSendInvoice(invoice.id);
  const voidInvoice = useVoidInvoice(invoice.id);
  const pdf = useDownloadInvoicePdf(invoice);
  const payLink = useCreatePayLink(invoice.id);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  const canPdf = pdfState(invoice);
  const canSend = sendState(invoice);
  const canVoid = voidState(invoice);
  const canPay = payState(invoice);
  const payUrl = canPay.allowed ? payPageUrl(invoice.payToken) : null;

  const createCheckout = async () => {
    try {
      const res = await payLink.mutateAsync();
      setCheckoutUrl(res.checkout.redirectUrl);
      try {
        await navigator.clipboard.writeText(res.checkout.redirectUrl);
      } catch {
        /* clipboard blocked: the link is still shown for manual copy */
      }
    } catch {
      /* toasted by the hook */
    }
  };

  // Why actions are unavailable (plan 7.4: "disable the action and explain why").
  const notes: string[] = [];
  if (!canPay.allowed && canPay.reason) notes.push(`Payments: ${canPay.reason}`);
  if (!canVoid.allowed && canVoid.reason && invoice.status !== "VOID") notes.push(`Void: ${canVoid.reason}`);
  if (!canSend.allowed && canSend.reason && invoice.status !== "VOID") notes.push(`Send: ${canSend.reason}`);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() => pdf.mutate()}
          disabled={!canPdf.allowed || pdf.isPending}
          title={canPdf.reason}
        >
          {pdf.isPending ? <Loader2 className="animate-spin" /> : <Download />}
          Download PDF
        </Button>

        <RoleGate allow={BILLING_ROLES}>
          <Button
            variant="outline"
            onClick={() => send.mutate()}
            disabled={!canSend.allowed || send.isPending}
            title={canSend.reason}
          >
            {send.isPending ? <Loader2 className="animate-spin" /> : <Mail />}
            Send
          </Button>

          {payUrl && <CopyButton value={payUrl} label="Copy pay link" successMessage="Pay link copied" />}

          <Button
            variant="outline"
            onClick={createCheckout}
            disabled={!canPay.allowed || payLink.isPending}
            title={canPay.reason}
          >
            {payLink.isPending ? <Loader2 className="animate-spin" /> : <Link2 />}
            Create Stripe checkout link
          </Button>

          <RecordPaymentDialog invoice={invoice} disabled={!canPay.allowed} />

          {invoice.status !== "VOID" && (
            <ConfirmDialog
              trigger={
                <Button variant="outline" disabled={!canVoid.allowed} title={canVoid.reason}>
                  <Ban />
                  Void
                </Button>
              }
              title={`Void ${invoice.number}?`}
              description="The customer will no longer be able to pay this invoice. This cannot be undone."
              destructive
              confirmLabel="Void invoice"
              reason={{ label: "Reason", placeholder: "e.g. Issued to the wrong customer", maxLength: 500, required: true }}
              onConfirm={(reason) => voidInvoice.mutateAsync(reason ?? "")}
            />
          )}
        </RoleGate>
      </div>

      {notes.length > 0 && (
        <ul className="grid gap-0.5 text-xs text-muted-foreground">
          {notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}

      {(payUrl || checkoutUrl) && (
        <RoleGate allow={BILLING_ROLES}>
          <div className="grid gap-3 rounded-lg border bg-card p-3 sm:p-4">
            {payUrl && <LinkBox label="Pay page link" url={payUrl} openLabel="Open pay page" />}
            {checkoutUrl && canPay.allowed && (
              <>
                <LinkBox label="Stripe checkout link (copied)" url={checkoutUrl} openLabel="Open Stripe checkout" />
                <p className="text-xs text-muted-foreground">
                  The invoice is marked paid when Stripe confirms the payment, not when this link is created.
                </p>
              </>
            )}
          </div>
        </RoleGate>
      )}
    </div>
  );
}
