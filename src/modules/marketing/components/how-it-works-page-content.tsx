import Link from "next/link";
import {
  ArrowRight,
  ChartNoAxesCombined,
  Check,
  CheckCircle2,
  CreditCard,
  Repeat2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { steps } from "@/modules/marketing/data";
import { FinalCtaSection } from "@/modules/marketing/components/home-sections";
import { MarketingPageHero } from "@/modules/marketing/components/page-hero";

const guardrails = [
  {
    icon: Repeat2,
    title: "Billing periods stay in sync",
    description:
      "Monthly, yearly or custom cadences are tracked automatically so every customer renews on the right day.",
  },
  {
    icon: CreditCard,
    title: "Payments stay tied to invoices",
    description:
      "Record manual payments or connect a gateway, and every transaction remains linked to its invoice.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Your numbers update as you go",
    description:
      "MRR, active subscriptions, renewals and overdue balances are visible from the moment you start billing.",
  },
] as const;

export function HowItWorksPageContent() {
  return (
    <>
      <MarketingPageHero
        eyebrow="How it works"
        title={
          <>
            From sign-up to recurring revenue in{" "}
            <span className="block bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 bg-clip-text text-transparent">
              four clear steps
            </span>
          </>
        }
        description="Get your billing operation running in an afternoon. Ledgerly handles the structure so your team can focus on customers."
      >
        <Button
          asChild
          size="lg"
          className="h-11 px-6 text-sm shadow-lg shadow-indigo-600/20"
        >
          <Link href="/signup">
            Create your workspace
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

      <section className="border-b border-zinc-200/70 bg-background py-20 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-indigo-600 uppercase">
              Step by step
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              A guided path from setup to first invoice
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              Each step builds on the last. By the time you reach step four,
              your plans, customers and billing cycles are working together.
            </p>
          </div>

          <ol className="mt-14 grid gap-5 lg:grid-cols-2">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <li key={step.number} className="h-full">
                  <Card className="flex h-full flex-col p-6 sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex size-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                        <Icon className="size-5" />
                      </span>
                      <span className="text-sm font-semibold tracking-[0.2em] text-indigo-300">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-zinc-950">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                      {step.description}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-zinc-100 pt-5">
                      {step.details.map((detail) => (
                        <li
                          key={detail}
                          className="flex items-start gap-2.5 text-sm text-zinc-700"
                        >
                          <Check className="mt-0.5 size-4 shrink-0 text-indigo-600" />
                          {detail}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50/60 px-3 py-2.5">
                      <CheckCircle2 className="size-4 shrink-0 text-indigo-600" />
                      <p className="text-xs font-medium text-indigo-800">
                        {step.outcome}
                      </p>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="relative overflow-hidden bg-zinc-950 py-20 text-white sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 15%, #818cf8 0, transparent 36%), radial-gradient(circle at 85% 80%, #38bdf8 0, transparent 34%)",
          }}
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge
              variant="outline"
              className="border-white/15 bg-white/5 text-indigo-200"
            >
              Built-in guardrails
            </Badge>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
              After setup, Ledgerly keeps the rhythm going
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              You do not need to babysit billing periods or reconcile
              spreadsheets. The workspace keeps the lifecycle moving while you
              stay informed.
            </p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-3 lg:gap-5">
            {guardrails.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-indigo-500/15 text-indigo-300">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold tracking-tight text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-col items-center justify-center gap-3 text-center sm:flex-row">
            <p className="text-sm text-zinc-400">
              Ready to see it with your own plans and customers?
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-indigo-300 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-400/50"
            >
              Create your workspace
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
