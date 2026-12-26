import type { Metadata } from "next";

import { InvalidPayLink, PayLoadError } from "@/features/pay/components/pay-page-states";
import { PayInvoiceView } from "@/features/pay/components/pay-invoice-view";
import { fetchPayInvoice } from "@/features/pay/server";

export const metadata: Metadata = {
  title: "Pay invoice",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** Hosted pay page (plan 6.1). Public: no login, no merchant header. */
export default async function PayPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const result = await fetchPayInvoice(token);

  if (result.kind === "not_found") return <InvalidPayLink />;
  if (result.kind === "error") return <PayLoadError />;
  return <PayInvoiceView token={token} invoice={result.invoice} />;
}
