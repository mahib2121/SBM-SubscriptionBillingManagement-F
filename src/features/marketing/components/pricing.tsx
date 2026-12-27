/*
 * From Uiverse.io by iconicchandu - https://uiverse.io/iconicchandu/slimy-pug-17
 * MIT License, Copyright (c) iconicchandu
 */
import Link from "next/link";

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
    tone: "green",
  },
  {
    name: "6 months",
    price: "2500.00",
    period: "every 6 months",
    note: "About BDT 417 a month. Saves BDT 500 on paying monthly.",
    highlight: true,
    tone: "blue",
  },
  {
    name: "Yearly",
    price: "5500.00",
    period: "a year",
    note: "About BDT 458 a month. Saves BDT 500 on paying monthly.",
    highlight: false,
    tone: "violet",
  },
] as const;

const INCLUDED = [
  "Plans, trials, pauses and cancellations",
  "Numbered VAT invoices as PDF & pay link",
  "Card payments through Stripe",
  "MRR, churn and upcoming renewals",
  "Owners and admins on one team",
  "Multiple businesses under one login",
] as const;

function CheckIcon() {
  return (
    <span className="ledgerly-pricing-card__check" aria-hidden>
      <svg
        className="size-3"
        fill="currentColor"
        viewBox="0 0 16 16"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          clipRule="evenodd"
          d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z"
          fillRule="evenodd"
        />
      </svg>
    </span>
  );
}

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-16">
      <Reveal className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
        <div data-reveal className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            One price, everything included.
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">
            Every plan has the full product. You only choose how often you pay.
          </p>
        </div>

        <ul className="mt-10 grid items-stretch gap-6 lg:mt-12 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <li key={plan.name} data-reveal className="flex">
              <div
                className={cn(
                  "ledgerly-pricing-card w-full",
                  plan.tone === "green" && "ledgerly-pricing-card--green",
                  plan.tone === "blue" && "ledgerly-pricing-card--blue",
                  plan.tone === "violet" && "ledgerly-pricing-card--violet",
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-base font-semibold tracking-tight text-white">
                      {plan.name}
                    </span>
                    {plan.highlight && (
                      <span className="rounded-full bg-[#38a3e8]/20 px-2.5 py-0.5 text-[11px] font-medium text-[#7bc8f7] ring-1 ring-[#38a3e8]/40">
                        Best value
                      </span>
                    )}
                  </div>
                  <p className="mt-1 min-h-[2.6rem] text-xs leading-relaxed text-[var(--pc-paragraph)]">
                    {plan.note}
                  </p>
                  <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
                    <span className="tabular text-3xl font-semibold tracking-tight text-white">
                      {bdt(plan.price)}
                    </span>
                    <span className="text-xs text-[var(--pc-paragraph)]">
                      {plan.period}
                    </span>
                  </p>
                </div>

                <hr className="ledgerly-pricing-card__line" />

                <ul className="flex flex-1 flex-col gap-2.5">
                  {INCLUDED.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <CheckIcon />
                      <span className="text-xs text-white/95">{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className="ledgerly-pricing-card__button mt-2 focus-visible:ring-[3px] focus-visible:ring-[#38a3e8]/60 focus-visible:outline-none"
                >
                  Create account
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
