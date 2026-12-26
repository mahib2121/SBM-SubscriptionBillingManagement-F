import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

import { SAMPLE } from "../sample-data";
import { CycleMotion } from "./cycle-motion";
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

/** Two things in the same grid cell; the animation crossfades between them. */
function Swap({
  step,
  before,
  after,
  className,
}: {
  step: 2 | 4;
  before: React.ReactNode;
  after: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("grid [&>*]:col-start-1 [&>*]:row-start-1", className)}>
      <span data-cycle-off={step}>{before}</span>
      <span data-cycle-on={step}>{after}</span>
    </span>
  );
}

function CardHead({ trial }: { trial: React.ReactNode }) {
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-medium tracking-tight">{SAMPLE.customer}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {SAMPLE.plan} · <span className="tabular">{bdt(SAMPLE.price)}</span>{" "}
            a month
          </p>
        </div>
        {trial}
      </div>
    </>
  );
}

function InvoiceBlock({ status }: { status: React.ReactNode }) {
  return (
    <div className="mt-5 border-t pt-4">
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-sm">{SAMPLE.invoiceNumber}</p>
        {status}
      </div>
      <div className="mt-3 space-y-1.5">
        <Row label={SAMPLE.plan} value={bdt(SAMPLE.price)} />
        <Row label={`VAT ${SAMPLE.vatRate}`} value={bdt(SAMPLE.vat)} />
        <Row
          label="Total"
          value={bdt(SAMPLE.total)}
          strong
          className="border-t pt-2"
        />
      </div>
    </div>
  );
}

function MrrBlock() {
  return (
    <div className="mt-5 border-t pt-4">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="text-muted-foreground">MRR</span>
        <span className="tabular">
          <span className="text-muted-foreground">
            {bdt(SAMPLE.mrrBefore)} to{" "}
          </span>
          <span className="font-semibold">{bdt(SAMPLE.mrrAfter)}</span>
        </span>
      </div>
      <MrrLine className="mt-3 h-12" />
    </div>
  );
}

const cardClass =
  "rounded-lg border bg-card p-5 text-card-foreground shadow-xs sm:p-6";

/** The subscription card as it looks after step `step` (1 to 4): the static version. */
export function CycleCard({
  step,
  className,
}: {
  step: 1 | 2 | 3 | 4;
  className?: string;
}) {
  return (
    <div className={cn(cardClass, className)}>
      <CardHead
        trial={<StatusBadge status={step === 1 ? "TRIALING" : "ACTIVE"} />}
      />
      <p className="mt-4 text-sm text-muted-foreground">
        {step === 1
          ? `${SAMPLE.trialDays}-day trial, first invoice when it ends`
          : `Trial ended after ${SAMPLE.trialDays} days`}
      </p>
      {step >= 3 && (
        <InvoiceBlock
          status={<StatusBadge status={step === 4 ? "PAID" : "OPEN"} />}
        />
      )}
      {step === 4 && <MrrBlock />}
    </div>
  );
}

/** One card holding every state, for the pinned animation. All blocks keep their space, so nothing jumps. */
function StageCard() {
  return (
    <div className={cardClass}>
      <CardHead
        trial={
          <Swap
            step={2}
            className="justify-items-end"
            before={<StatusBadge status="TRIALING" />}
            after={<StatusBadge status="ACTIVE" />}
          />
        }
      />
      <Swap
        step={2}
        className="mt-4 text-sm text-muted-foreground"
        before={`${SAMPLE.trialDays}-day trial, first invoice when it ends`}
        after={`Trial ended after ${SAMPLE.trialDays} days`}
      />
      <div data-cycle-block="3">
        <InvoiceBlock
          status={
            <Swap
              step={4}
              className="justify-items-end"
              before={<StatusBadge status="OPEN" />}
              after={<StatusBadge status="PAID" />}
            />
          }
        />
      </div>
      <div data-cycle-block="4">
        <MrrBlock />
      </div>
    </div>
  );
}

export function BillingCycle() {
  return (
    <section id="how-it-works" className="scroll-mt-16 border-t bg-muted/40">
      <CycleMotion>
        <div
          data-cycle-pin
          className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-16"
        >
          <div className="max-w-2xl">
            <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              One subscription, from plan to paid.
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Follow {SAMPLE.customer} on {SAMPLE.plan} through one billing
              cycle.
            </p>
          </div>

          {/* Static steps: phones, tablets, reduced motion and no JS. */}
          <ol
            data-cycle-static
            className="mt-12 space-y-12 lg:mt-16 lg:space-y-16"
          >
            {CYCLE_STEPS.map((s, i) => (
              <li
                key={s.title}
                className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-center lg:gap-16"
              >
                <div className="max-w-md">
                  <p className="tabular text-sm text-muted-foreground">
                    Step {i + 1} of 4
                  </p>
                  <h3 className="mt-2 text-xl font-medium tracking-tight">
                    {s.title}
                  </h3>
                  <p className="mt-3 text-base text-muted-foreground">
                    {s.text}
                  </p>
                </div>
                <CycleCard step={(i + 1) as 1 | 2 | 3 | 4} />
              </li>
            ))}
          </ol>

          {/* Pinned stage, shown by CycleMotion from 1024px. A copy of the steps above, so hidden from assistive tech. */}
          <div
            data-cycle-stage
            aria-hidden
            className="mt-12 hidden grid-cols-[minmax(0,1fr)_minmax(0,28rem)] items-center gap-16"
          >
            <div>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <span
                    key={n}
                    data-cycle-dot={n}
                    className="size-2 rounded-full bg-primary"
                  />
                ))}
              </div>
              <div className="mt-6 grid [&>*]:col-start-1 [&>*]:row-start-1">
                {CYCLE_STEPS.map((s, i) => (
                  <div
                    key={s.title}
                    data-cycle-text={i + 1}
                    className="max-w-md"
                  >
                    <p className="tabular text-sm text-muted-foreground">
                      Step {i + 1} of 4
                    </p>
                    <h3 className="mt-2 text-2xl font-medium tracking-tight">
                      {s.title}
                    </h3>
                    <p className="mt-3 text-lg text-muted-foreground">
                      {s.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <StageCard />
          </div>
        </div>
      </CycleMotion>
    </section>
  );
}
