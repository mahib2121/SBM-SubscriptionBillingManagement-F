import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  pricingComparisonRows,
  pricingFaqs,
  pricingPlans,
} from "@/modules/marketing/data";
import { FinalCtaSection } from "@/modules/marketing/components/home-sections";
import { MarketingPageHero } from "@/modules/marketing/components/page-hero";

export function PricingPageContent() {
  return (
    <>
      <MarketingPageHero
        eyebrow="Pricing"
        title={
          <>
            Simple pricing that{" "}
            <span className="block bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 bg-clip-text text-transparent">
              grows with you
            </span>
          </>
        }
        description="Start free, upgrade when you are ready. Every plan includes the core billing workspace your team needs to run recurring revenue."
      >
        <Button
          asChild
          size="lg"
          className="h-11 px-6 text-sm shadow-lg shadow-indigo-600/20"
        >
          <Link href="/signup">
            Get Started
            <ArrowRight />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="h-11 border-zinc-300 px-6 text-sm shadow-xs"
        >
          <Link href="/features">Explore features</Link>
        </Button>
      </MarketingPageHero>

      <section className="border-b border-zinc-200/70 bg-white py-20 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-6 lg:grid-cols-3">
            {pricingPlans.map((plan) => (
              <Card
                key={plan.name}
                className={
                  plan.highlighted
                    ? "relative flex flex-col border-primary/30 p-7 shadow-xl shadow-indigo-600/10 ring-1 ring-primary/15"
                    : "flex flex-col p-7"
                }
              >
                {plan.highlighted ? (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 shadow-sm">
                    Most popular
                  </Badge>
                ) : null}

                <div>
                  <h2 className="text-base font-semibold tracking-tight text-zinc-950">
                    {plan.name}
                  </h2>
                  <p className="mt-2 min-h-[42px] text-sm leading-relaxed text-zinc-600">
                    {plan.description}
                  </p>
                </div>

                <div className="mt-6 flex items-end gap-1.5">
                  <span className="text-4xl font-semibold tracking-tight text-zinc-950">
                    {plan.price}
                  </span>
                  <span className="pb-1 text-sm text-zinc-500">
                    {plan.cadence}
                  </span>
                </div>

                <ul className="mt-7 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-zinc-700"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-indigo-600" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  variant={plan.highlighted ? "default" : "outline"}
                  size="lg"
                  className="mt-8 h-11 w-full"
                >
                  <Link href="/signup">{plan.cta}</Link>
                </Button>
              </Card>
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-zinc-500">
            All prices are in USD. Start free with no credit card required —
            upgrade, downgrade or cancel anytime.
          </p>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-background py-20 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-indigo-600 uppercase">
              Compare plans
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Find the plan that fits your team
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              Compare what is included in each plan. You can move to a different
              plan whenever your business needs change.
            </p>
          </div>

          <div className="mt-12 overflow-x-auto rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <caption className="sr-only">
                Feature comparison for the Starter, Growth and Scale plans
              </caption>
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/80">
                  <th
                    scope="col"
                    className="w-[34%] px-5 py-4 text-xs font-semibold tracking-[0.14em] text-zinc-500 uppercase"
                  >
                    Feature
                  </th>
                  {pricingPlans.map((plan) => (
                    <th
                      key={plan.name}
                      scope="col"
                      className={cn(
                        "px-5 py-4 text-center",
                        plan.highlighted && "bg-indigo-50/60",
                      )}
                    >
                      <span className="block text-sm font-semibold text-zinc-950">
                        {plan.name}
                      </span>
                      <span className="mt-0.5 block text-xs font-normal text-zinc-500">
                        {plan.price} {plan.cadence}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {pricingComparisonRows.map((row) => (
                  <tr key={row.feature} className="hover:bg-zinc-50/60">
                    <th
                      scope="row"
                      className="px-5 py-3.5 text-sm font-medium text-zinc-700"
                    >
                      {row.feature}
                    </th>
                    {row.values.map((value, index) => (
                      <td
                        key={index}
                        className={cn(
                          "px-5 py-3.5 text-center text-sm text-zinc-700",
                          index === 1 && "bg-indigo-50/30",
                        )}
                      >
                        {typeof value === "boolean" ? (
                          <span className="inline-flex items-center justify-center">
                            {value ? (
                              <Check
                                className="size-4 text-indigo-600"
                                aria-hidden="true"
                              />
                            ) : (
                              <Minus
                                className="size-4 text-zinc-300"
                                aria-hidden="true"
                              />
                            )}
                            <span className="sr-only">
                              {value ? "Included" : "Not included"}
                            </span>
                          </span>
                        ) : (
                          value
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-white py-20 sm:py-24">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-indigo-600 uppercase">
              Pricing FAQ
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Questions about plans and billing
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              Everything you need to know before choosing a plan. Still unsure?
              Start free and upgrade when it makes sense for your team.
            </p>
          </div>

          <div className="mt-12 space-y-3">
            {pricingFaqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-xl border border-zinc-200/80 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md text-sm font-semibold tracking-tight text-zinc-950 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown
                    className="size-4 shrink-0 text-zinc-400 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
