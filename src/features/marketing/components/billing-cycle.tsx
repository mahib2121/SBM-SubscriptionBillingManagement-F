import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

import { SAMPLE } from "../sample-data";
import { bdt, MrrLine, Row } from "./product-pictures";

export const CYCLE_STEPS = [
  {
    title: "Plan chosen",
    text: `${SAMPLE.customer} signs up for ${SAMPLE.plan} at ${bdt(SAMPLE.price)} a month, starting with a ${SAMPLE.trialDays}-day trial.`,
  },
  {
    title: "Trial ends",
    text: "When the trial is over, the subscription turns from trialing to active.",
  },
  {
    title: "Invoice sent",
    text: `The invoice is numbered, VAT is added, and the customer gets a link to pay ${bdt(SAMPLE.total)} by card.`,
  },
  {
    title: "Paid",
    text: `The card payment marks the invoice paid, and MRR rises by ${bdt(SAMPLE.price)}.`,
  },
] as const;

/**
 * The subscription card as it looks after step `step` (1 to 4). The pinned desktop animation
 * renders this with step 4 and moves between states with the data-cycle-* hooks.
 */
export function CycleCard({ step, className }: { step: 1 | 2 | 3 | 4; className?: string }) {
  return (
    <div className={cn("rounded-lg border bg-card p-5 text-card-foreground shadow-xs sm:p-6", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold tracking-tight">{SAMPLE.customer}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {SAMPLE.plan} · <span className="tabular">{bdt(SAMPLE.price)}</span> a month
          </p>
        </div>
        <StatusBadge status={step === 1 ? "TRIALING" : "ACTIVE"} />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        {step === 1 ? `${SAMPLE.trialDays}-day trial, first invoice when it ends` : `Trial ended after ${SAMPLE.trialDays} days`}
      </p>

      {step >= 3 && (
        <div className="mt-5 border-t pt-4">
          <div className="flex items-center justify-between gap-4">
            <p className="tabular text-sm font-medium">{SAMPLE.invoiceNumber}</p>
            <StatusBadge status={step === 4 ? "PAID" : "OPEN"} />
          </div>
          <div className="mt-3 space-y-1.5">
            <Row label={SAMPLE.plan} value={bdt(SAMPLE.price)} />
            <Row label={`VAT ${SAMPLE.vatRate}`} value={bdt(SAMPLE.vat)} />
            <Row label="Total" value={bdt(SAMPLE.total)} strong className="border-t pt-2" />
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="mt-5 border-t pt-4">
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="text-muted-foreground">MRR</span>
            <span className="tabular">
              <span className="text-muted-foreground">{bdt(SAMPLE.mrrBefore)} to </span>
              <span className="font-semibold">{bdt(SAMPLE.mrrAfter)}</span>
            </span>
          </div>
          <MrrLine className="mt-3 h-12" />
        </div>
      )}
    </div>
  );
}

/** Section 3.3, static version: the four steps stacked, each card in its finished state. */
export function BillingCycle() {
  return (
    <section id="how-it-works" className="scroll-mt-16 border-t bg-muted/40">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">One subscription, from plan to paid.</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Follow {SAMPLE.customer} on {SAMPLE.plan} through one billing cycle.
          </p>
        </div>
        <ol className="mt-12 space-y-12 lg:mt-16 lg:space-y-16">
          {CYCLE_STEPS.map((s, i) => (
            <li key={s.title} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-center lg:gap-16">
              <div className="max-w-md">
                <p className="tabular text-sm text-muted-foreground">Step {i + 1} of 4</p>
                <h3 className="mt-2 text-xl font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-3 text-base text-muted-foreground">{s.text}</p>
              </div>
              <CycleCard step={(i + 1) as 1 | 2 | 3 | 4} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
