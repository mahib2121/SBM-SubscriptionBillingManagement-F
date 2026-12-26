import { Check } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { bdt } from "./product-pictures";
import { Reveal } from "./reveal";

/** Fixed prices. Amounts are display strings, never calculated (UI_REDESIGN.md 3.3). */
const PLANS = [
  {
    name: "Monthly",
    price: "500.00",
    period: "a month",
    note: "Billed every month. Cancel any time.",
    highlight: false,
  },
  {
    name: "6 months",
    price: "2500.00",
    period: "every 6 months",
    note: "About BDT 417 a month. Saves BDT 500 on paying monthly.",
    highlight: true,
  },
  {
    name: "Yearly",
    price: "5500.00",
    period: "a year",
    note: "About BDT 458 a month. Saves BDT 500 on paying monthly.",
    highlight: false,
  },
] as const;

const INCLUDED = [
  "Plans and subscriptions, with trials, pauses and cancellations",
  "Numbered invoices with VAT, as PDF and a payment link",
  "Card payments through Stripe",
  "MRR, churn and upcoming renewals",
  "Owners and admins on one team",
  "Every business you run, under one login",
];

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-16 border-b">
      <Reveal className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
        <div data-reveal className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            One price, everything included.
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">
            Every plan has the full product. You only choose how often you pay.
          </p>
        </div>

        <ul className="mt-10 grid gap-5 lg:mt-12 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <li
              key={plan.name}
              data-reveal
              className={cn(
                "flex flex-col rounded-xl border bg-card p-6 text-card-foreground sm:p-8",
                plan.highlight && "border-primary ring-1 ring-primary",
              )}
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold tracking-tight">{plan.name}</h3>
                {plan.highlight && (
                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
                    Best value
                  </span>
                )}
              </div>
              <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
                <span className="tabular text-4xl font-semibold tracking-tight">
                  {bdt(plan.price)}
                </span>
                <span className="text-muted-foreground">{plan.period}</span>
              </p>
              <p className="mt-3 text-sm text-pretty text-muted-foreground">{plan.note}</p>
              <Button
                asChild
                size="lg"
                variant={plan.highlight ? "default" : "outline"}
                className="mt-8 w-full"
              >
                <Link href="/register">Create account</Link>
              </Button>
            </li>
          ))}
        </ul>

        <div data-reveal className="mt-10 rounded-xl border bg-muted/40 p-6 sm:p-8">
          <h3 className="font-semibold">Every plan includes</h3>
          <ul className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {INCLUDED.map((item) => (
              <li key={item} className="flex gap-2.5">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
