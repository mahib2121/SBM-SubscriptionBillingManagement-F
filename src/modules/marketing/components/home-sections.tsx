import Link from "next/link";
import {
  ArrowRight,
  ChartNoAxesCombined,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  CreditCard,
  FileText,
  Layers,
  Package,
  Repeat2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  WalletCards,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const chartBars = [34, 42, 38, 52, 47, 61, 56, 70, 66, 79, 74, 92];

const features = [
  {
    icon: Package,
    title: "Products & flexible plans",
    description:
      "Model recurring or one-time offerings with tiers, billing intervals, trial periods and add-ons your customers understand.",
  },
  {
    icon: Repeat2,
    title: "Recurring subscriptions",
    description:
      "Start, pause, resume or cancel subscriptions with clear billing timelines and predictable period-end behaviour.",
  },
  {
    icon: FileText,
    title: "Invoices that get paid",
    description:
      "Generate itemized invoices with due dates, payment links and clean records for every billing cycle.",
  },
  {
    icon: CreditCard,
    title: "Payments & gateways",
    description:
      "Record payments, connect your payment gateways and keep every transaction tied back to its invoice.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Revenue analytics",
    description:
      "Track MRR, active subscriptions, churn, overdue balances and upcoming renewals from one focused dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "Team access & audit trail",
    description:
      "Invite teammates, assign role-based permissions and keep a complete activity log across your workspace.",
  },
] as const;

const steps = [
  {
    number: "01",
    icon: Sparkles,
    title: "Create your workspace",
    description:
      "Sign up in minutes and open your merchant workspace. No setup calls or technical onboarding required.",
  },
  {
    number: "02",
    icon: Layers,
    title: "Add products & plans",
    description:
      "Define your pricing, billing cadence and trial periods so every subscription starts on the right terms.",
  },
  {
    number: "03",
    icon: Users,
    title: "Add customers & subscribe",
    description:
      "Create customer billing profiles and put them on a plan with a few clicks — recurring revenue starts here.",
  },
  {
    number: "04",
    icon: ChartNoAxesCombined,
    title: "Invoice, collect & track",
    description:
      "Send invoices, record payments and watch MRR, renewals and overdue balances in real time.",
  },
] as const;

const benefits = [
  {
    title: "Never miss a renewal",
    description:
      "Trials and billing periods stay in sync, with upcoming renewals visible before they arrive.",
  },
  {
    title: "Collect payments faster",
    description:
      "Clear invoices and overdue tracking make it easy to follow up and get paid on time.",
  },
  {
    title: "Know your numbers",
    description:
      "See MRR, active subscriptions and overdue balances without exporting a single spreadsheet.",
  },
  {
    title: "Grow with confidence",
    description:
      "Multi-tenant workspaces and role-based permissions keep the right people in control.",
  },
] as const;

const pricingPlans = [
  {
    name: "Starter",
    price: "$0",
    cadence: "forever",
    description: "For founders validating their first subscription offer.",
    features: [
      "Up to 25 active subscriptions",
      "Products & plans",
      "Invoicing & payment tracking",
      "Single merchant workspace",
    ],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "$49",
    cadence: "per month",
    description: "For growing SaaS teams ready to automate recurring revenue.",
    features: [
      "Unlimited subscriptions",
      "Team roles & permissions",
      "Revenue analytics & reporting",
      "Payment gateway connections",
      "Priority email support",
    ],
    cta: "Get Started",
    highlighted: true,
  },
  {
    name: "Scale",
    price: "$149",
    cadence: "per month",
    description: "For established businesses with complex billing operations.",
    features: [
      "Everything in Growth",
      "Multiple merchant workspaces",
      "Advanced activity audit log",
      "Custom onboarding",
      "Dedicated support",
    ],
    cta: "Get Started",
    highlighted: false,
  },
] as const;

function HeroDashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div
        aria-hidden="true"
        className="absolute -inset-5 -z-10 rounded-[2rem] bg-gradient-to-tr from-indigo-200/60 via-sky-100/60 to-transparent blur-2xl"
      />

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-2xl shadow-indigo-950/10">
        <div className="flex items-center gap-2 border-b bg-zinc-50/90 px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-400/80" aria-hidden="true" />
          <span className="size-2.5 rounded-full bg-amber-400/80" aria-hidden="true" />
          <span className="size-2.5 rounded-full bg-emerald-400/80" aria-hidden="true" />
          <div className="ml-2 flex h-7 flex-1 items-center rounded-md border border-zinc-200 bg-white px-3 text-[11px] text-zinc-400">
            app.ledgerly.io/dashboard
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.14em] text-zinc-400 uppercase">
                Overview
              </p>
              <p className="mt-0.5 text-sm font-semibold text-zinc-900">
                Good morning, Alex
              </p>
            </div>
            <Badge variant="success" className="gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Live
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-xl border border-zinc-200/80 bg-white p-3">
              <p className="text-[10px] font-medium text-zinc-400">MRR</p>
              <p className="mt-1 text-sm font-semibold tracking-tight text-zinc-950 sm:text-base">
                $84,250
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-emerald-600">+12.4%</p>
            </div>
            <div className="rounded-xl border border-zinc-200/80 bg-white p-3">
              <p className="text-[10px] font-medium text-zinc-400">Active subs</p>
              <p className="mt-1 text-sm font-semibold tracking-tight text-zinc-950 sm:text-base">
                1,248
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-emerald-600">+8.1%</p>
            </div>
            <div className="rounded-xl border border-zinc-200/80 bg-white p-3">
              <p className="text-[10px] font-medium text-zinc-400">Overdue</p>
              <p className="mt-1 text-sm font-semibold tracking-tight text-zinc-950 sm:text-base">
                7
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-amber-600">Review</p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-zinc-500">
                  Monthly recurring revenue
                </p>
                <p className="mt-1 text-xl font-semibold tracking-tight text-zinc-950">
                  $84,250
                </p>
              </div>
              <Badge variant="success" className="gap-1">
                <TrendingUp className="size-3" />
                +18.2%
              </Badge>
            </div>
            <div className="mt-5 flex h-24 items-end gap-1.5 sm:gap-2" aria-hidden="true">
              {chartBars.map((height, index) => (
                <div
                  key={index}
                  style={{ height: `${height}%` }}
                  className={
                    index === chartBars.length - 1
                      ? "flex-1 rounded-t-md bg-primary"
                      : index >= chartBars.length - 4
                        ? "flex-1 rounded-t-md bg-indigo-300"
                        : "flex-1 rounded-t-md bg-indigo-100"
                  }
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-zinc-400">
              <span>Jan</span>
              <span>Mar</span>
              <span>May</span>
              <span>Jul</span>
              <span>Sep</span>
              <span>Nov</span>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200/80 bg-white">
            <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
              <p className="text-xs font-semibold text-zinc-800">Recent invoices</p>
              <span className="text-[11px] font-medium text-indigo-600">
                View all
              </span>
            </div>
            <div className="divide-y divide-zinc-100">
              {[
                { name: "Acme Corp", id: "INV-1042", amount: "$1,499.00", status: "Paid" },
                { name: "Northstar Labs", id: "INV-1041", amount: "$299.00", status: "Pending" },
                { name: "Bluepeak Studio", id: "INV-1040", amount: "$749.00", status: "Overdue" },
              ].map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-zinc-800">
                      {invoice.name}
                    </p>
                    <p className="text-[10px] text-zinc-400">{invoice.id}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-medium text-zinc-700">
                      {invoice.amount}
                    </span>
                    <Badge
                      variant={
                        invoice.status === "Paid"
                          ? "success"
                          : invoice.status === "Pending"
                            ? "warning"
                            : "danger"
                      }
                      className="px-2 py-0 text-[10px]"
                    >
                      {invoice.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-24 -left-4 hidden items-center gap-3 rounded-xl border border-zinc-200/80 bg-white/95 px-4 py-3 shadow-xl shadow-indigo-950/10 backdrop-blur xl:flex">
        <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-4" />
        </span>
        <div>
          <p className="text-[11px] font-medium text-zinc-500">Payment received</p>
          <p className="text-sm font-semibold text-zinc-950">+$1,499.00</p>
        </div>
      </div>

      <div className="absolute -right-3 bottom-16 hidden items-center gap-3 rounded-xl border border-zinc-200/80 bg-white/95 px-4 py-3 shadow-xl shadow-indigo-950/10 backdrop-blur lg:flex">
        <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <CircleDollarSign className="size-4" />
        </span>
        <div>
          <p className="text-[11px] font-medium text-zinc-500">Renewals ahead</p>
          <p className="text-sm font-semibold text-zinc-950">32 this month</p>
        </div>
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-white via-white to-background"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 18%, rgba(99, 102, 241, 0.13) 0, transparent 34%), radial-gradient(circle at 88% 12%, rgba(56, 189, 248, 0.12) 0, transparent 30%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-200/70 to-transparent"
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:pt-24 lg:pb-28">
        <div>
          <Badge
            variant="outline"
            className="gap-1.5 border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700"
          >
            <Sparkles className="size-3.5" />
            Subscription billing platform
          </Badge>

          <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.06] tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.5rem]">
            Recurring billing on autopilot.
            <span className="mt-1 block bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 bg-clip-text text-transparent">
              Revenue you can actually see.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
            Ledgerly brings products, plans, subscriptions, invoices and payments
            into one calm workspace — so modern SaaS teams spend less time on
            billing admin and more time growing.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
              <Link href="/login">Login</Link>
            </Button>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-500">
            {["Free to get started", "Set up in minutes", "No credit card required"].map(
              (item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="size-4 text-indigo-600" />
                  {item}
                </li>
              ),
            )}
          </ul>

          <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-zinc-200/80 pt-6">
            <div>
              <p className="text-sm font-semibold tracking-tight text-zinc-950">
                Plans &amp; products
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">Built for any cadence</p>
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-zinc-950">
                Invoices &amp; payments
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">Connected end to end</p>
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-zinc-950">
                Revenue insights
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">MRR at a glance</p>
            </div>
          </div>
        </div>

        <HeroDashboardPreview />
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="scroll-mt-24 border-y border-zinc-200/70 bg-background py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.16em] text-indigo-600 uppercase">
            Features
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            One workspace for the entire subscription lifecycle
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-600">
            Everything you need to launch, bill and grow recurring revenue —
            without stitching together spreadsheets and disconnected tools.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="group p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-950/5"
              >
                <div className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 transition-colors group-hover:bg-primary group-hover:text-white group-hover:ring-primary">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-zinc-950">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-24 overflow-hidden bg-zinc-950 py-20 text-white sm:py-28"
    >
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
          <p className="text-xs font-semibold tracking-[0.16em] text-indigo-300 uppercase">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            From first customer to predictable revenue in four steps
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-400">
            Get your billing operation running in an afternoon. Ledgerly handles
            the structure so your team can focus on customers.
          </p>
        </div>

        <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <li
                key={step.number}
                className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-[0.2em] text-indigo-300/80">
                    {step.number}
                  </span>
                  <span className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-indigo-500/15 text-indigo-300">
                    <Icon className="size-5" />
                  </span>
                </div>
                <h3 className="mt-6 text-base font-semibold tracking-tight text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>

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
  );
}

export function BenefitsSection() {
  return (
    <section id="benefits" className="scroll-mt-24 bg-background py-20 sm:py-28">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-indigo-600 uppercase">
            Benefits
          </p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            Less billing admin. More time to grow.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600">
            When plans, invoices and payments live in one place, your team stops
            chasing details and starts making decisions from numbers it can trust.
          </p>

          <ul className="mt-9 space-y-6">
            {benefits.map((benefit) => (
              <li key={benefit.title} className="flex gap-3.5">
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                  <CheckCircle2 className="size-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold tracking-tight text-zinc-950">
                    {benefit.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                    {benefit.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-9">
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href="/signup">
                Start your workspace
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="p-6 sm:col-span-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-zinc-500">
                  Monthly recurring revenue
                </p>
                <p className="mt-1.5 text-3xl font-semibold tracking-tight text-zinc-950">
                  $84,250
                </p>
              </div>
              <Badge variant="success" className="gap-1">
                <TrendingUp className="size-3" />
                +18.2%
              </Badge>
            </div>
            <div className="mt-6 flex h-28 items-end gap-1.5 sm:gap-2" aria-hidden="true">
              {chartBars.map((height, index) => (
                <div
                  key={index}
                  style={{ height: `${height}%` }}
                  className={
                    index === chartBars.length - 1
                      ? "flex-1 rounded-t-md bg-primary"
                      : "flex-1 rounded-t-md bg-indigo-100"
                  }
                />
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
              <Repeat2 className="size-5" />
            </span>
            <p className="mt-4 text-sm font-medium text-zinc-500">
              Active subscriptions
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
              1,248
            </p>
            <p className="mt-1 text-xs text-zinc-500">Across 6 active plans</p>
          </Card>

          <Card className="p-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              <WalletCards className="size-5" />
            </span>
            <p className="mt-4 text-sm font-medium text-zinc-500">
              Invoices collected
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
              94%
            </p>
            <p className="mt-1 text-xs text-zinc-500">With clear payment links</p>
          </Card>

          <Card className="p-6 sm:col-span-2">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold tracking-tight text-zinc-950">
                  Upcoming renewals
                </p>
                <p className="mt-1 text-sm text-zinc-500">
                  32 subscriptions renew in the next 30 days.
                </p>
              </div>
              <Badge variant="info" className="gap-1">
                <Clock3 className="size-3" />
                30 days
              </Badge>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-100">
              <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-indigo-500 to-sky-400" />
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="scroll-mt-24 border-y border-zinc-200/70 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.16em] text-indigo-600 uppercase">
            Pricing
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            Simple pricing that grows with you
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-600">
            Start free, upgrade when you are ready. Every plan includes the core
            billing workspace your team needs to run recurring revenue.
          </p>
        </div>

        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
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
                <h3 className="text-base font-semibold tracking-tight text-zinc-950">
                  {plan.name}
                </h3>
                <p className="mt-2 min-h-[42px] text-sm leading-relaxed text-zinc-600">
                  {plan.description}
                </p>
              </div>

              <div className="mt-6 flex items-end gap-1.5">
                <span className="text-4xl font-semibold tracking-tight text-zinc-950">
                  {plan.price}
                </span>
                <span className="pb-1 text-sm text-zinc-500">{plan.cadence}</span>
              </div>

              <ul className="mt-7 flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-zinc-700">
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
      </div>
    </section>
  );
}

export function FinalCtaSection() {
  return (
    <section className="scroll-mt-24 bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-zinc-950 px-6 py-14 text-center text-white shadow-2xl shadow-indigo-950/20 sm:px-12 sm:py-16 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, #6366f1 0, transparent 38%), radial-gradient(circle at 80% 80%, #38bdf8 0, transparent 36%)",
            }}
          />

          <div className="relative mx-auto max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-indigo-300 uppercase">
              Ready when you are
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
              Put your subscription billing on autopilot.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              Create your Ledgerly account and start managing plans, customers,
              invoices and revenue from one focused workspace.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-11 bg-white px-6 text-sm text-zinc-950 shadow-lg shadow-black/20 hover:bg-zinc-100"
              >
                <Link href="/signup">
                  Create Free Account
                  <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-11 border-white/20 bg-white/5 px-6 text-sm text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/login">Login</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
