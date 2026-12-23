import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  FileText,
  Rocket,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { benefits } from "@/modules/marketing/data";
import { FinalCtaSection } from "@/modules/marketing/components/home-sections";
import { MarketingPageHero } from "@/modules/marketing/components/page-hero";

const audiences = [
  {
    icon: Rocket,
    title: "Founders & small teams",
    description:
      "Launch a subscription offer without hiring a billing team or piecing together spreadsheets.",
    points: [
      "Start free on the Starter plan",
      "Publish plans in minutes",
      "Share clear invoice payment links",
    ],
  },
  {
    icon: FileText,
    title: "Finance & operations",
    description:
      "Close the books with billing records that match what actually happened in your business.",
    points: [
      "Every payment tied to an invoice",
      "Overdue balances at a glance",
      "Activity audit log for every change",
    ],
  },
  {
    icon: Building2,
    title: "Growing SaaS teams",
    description:
      "Scale recurring revenue without adding billing admin as your customer base grows.",
    points: [
      "Unlimited subscriptions on Growth",
      "Role-based team access",
      "Revenue analytics & reporting",
    ],
  },
] as const;

const outcomes = [
  {
    value: "1 workspace",
    label:
      "Products, plans, customers, invoices and payments in one focused place.",
  },
  {
    value: "4 steps",
    label: "From creating an account to sending your first invoice.",
  },
  {
    value: "Live",
    label: "Visibility into MRR, upcoming renewals and overdue balances.",
  },
] as const;

export function BenefitsPageContent() {
  return (
    <>
      <MarketingPageHero
        eyebrow="Benefits"
        title={
          <>
            Less billing admin.{" "}
            <span className="block bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 bg-clip-text text-transparent">
              More time to grow.
            </span>
          </>
        }
        description="When plans, invoices and payments live in one place, your team stops chasing details and starts making decisions from numbers it can trust."
      >
        <Button
          asChild
          size="lg"
          className="h-11 px-6 text-sm shadow-lg shadow-indigo-600/20"
        >
          <Link href="/signup">
            Start your workspace
            <ArrowRight />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="h-11 border-zinc-300 px-6 text-sm shadow-xs"
        >
          <Link href="/pricing">See plans</Link>
        </Button>
      </MarketingPageHero>

      <section className="border-b border-zinc-200/70 bg-background py-20 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-indigo-600 uppercase">
              Key benefits
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              What changes when billing finally works together
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              Ledgerly removes the manual handoffs between plans, invoices and
              payments so your team can focus on customers instead of chasing
              details.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <Card
                  key={benefit.title}
                  className="group p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-950/5 sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 transition-colors group-hover:bg-primary group-hover:text-white group-hover:ring-primary">
                      <Icon className="size-5" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/70 px-3 py-1 text-xs font-medium text-indigo-700">
                      <BadgeCheck className="size-3.5" />
                      {benefit.highlight}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-zinc-950">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {benefit.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-zinc-950 py-16 text-white sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 15%, #818cf8 0, transparent 36%), radial-gradient(circle at 85% 80%, #38bdf8 0, transparent 34%)",
          }}
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-3 sm:gap-6">
            {outcomes.map((outcome) => (
              <div key={outcome.value} className="text-center sm:text-left">
                <p className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  {outcome.value}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {outcome.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200/70 bg-background py-20 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-indigo-600 uppercase">
              Who it is for
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Built for teams that live in the numbers
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              Whether you are validating your first offer or running billing for
              a growing SaaS business, the workspace adapts to how your team
              works.
            </p>
          </div>

          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {audiences.map((audience) => {
              const Icon = audience.icon;
              return (
                <Card key={audience.title} className="flex flex-col p-6 sm:p-7">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold tracking-tight text-zinc-950">
                    {audience.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {audience.description}
                  </p>
                  <ul className="mt-5 flex-1 space-y-2.5 border-t border-zinc-100 pt-5">
                    {audience.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-zinc-700"
                      >
                        <Check className="mt-0.5 size-4 shrink-0 text-indigo-600" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </Card>
              );
            })}
          </div>

          <div className="mt-12 flex justify-center">
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href="/signup">
                Start your workspace
                <TrendingUp />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
