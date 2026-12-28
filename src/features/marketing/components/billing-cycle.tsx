import { cn } from "@/lib/utils";

import { SAMPLE } from "../sample-data";
import { bdt } from "./product-pictures";
import { Reveal } from "./reveal";

const CYCLE_STEPS = [
  {
    title: "Plan chosen",
    when: "Day 1",
    text: `${SAMPLE.plan} at ${bdt(SAMPLE.price)} a month, starting with a ${SAMPLE.trialDays}-day trial.`,
  },
  {
    title: "Trial ends",
    when: `Day ${SAMPLE.trialDays}`,
    text: "The subscription turns from trialing to active.",
  },
  {
    title: "Invoice sent",
    when: SAMPLE.issued,
    text: `Numbered, with VAT added. ${bdt(SAMPLE.total)} is due by ${SAMPLE.due}.`,
  },
  {
    title: "Paid",
    when: "4 Dec 2026",
    text: "The customer pays by card. December is marked paid and January is scheduled.",
  },
] as const;

export function BillingCycle() {
  return (
    <section id="how-it-works" className="scroll-mt-16">
      <Reveal className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
        <div data-reveal className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            One subscription, from plan to paid.
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">
            Follow {SAMPLE.customer} on {SAMPLE.plan} through one billing cycle.
          </p>
        </div>

        <ol className="mt-10 grid items-stretch gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-5">
          {CYCLE_STEPS.map((s, i) => {
            const last = i === CYCLE_STEPS.length - 1;
            return (
              <li key={s.title} data-reveal className="flex">
                <div
                  className={cn(
                    "home-card flex w-full flex-col bg-card p-5 text-card-foreground",
                    last && "border-primary/60",
                  )}
                >
                  <div className="home-card__shine" aria-hidden />
                  <div className="home-card__glow" aria-hidden />
                  <div className="relative z-10 flex flex-1 flex-col">
                    {/* How far through the cycle this step is: a quarter per step. */}
                    <div aria-hidden className="h-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${((i + 1) / CYCLE_STEPS.length) * 100}%` }}
                      />
                    </div>
                    <p className="tabular mt-4 text-sm text-muted-foreground">
                      Step {i + 1}, {s.when}
                    </p>
                    <h3 className="home-card__title mt-1 text-lg font-semibold tracking-tight">{s.title}</h3>
                    <p className="home-card__desc mt-2 text-sm text-pretty text-muted-foreground">{s.text}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </section>
  );
}
