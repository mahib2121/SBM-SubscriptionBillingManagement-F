import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { additionalCapabilities, features } from "@/modules/marketing/data";
import { FinalCtaSection } from "@/modules/marketing/components/home-sections";
import { MarketingPageHero } from "@/modules/marketing/components/page-hero";

export function FeaturesPageContent() {
  return (
    <>
      <MarketingPageHero
        eyebrow="Features"
        title={
          <>
            One workspace for the entire{" "}
            <span className="block bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 bg-clip-text text-transparent">
              subscription lifecycle
            </span>
          </>
        }
        description="Everything you need to launch, bill and grow recurring revenue — without stitching together spreadsheets and disconnected tools."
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
          <Link href="/pricing">View pricing</Link>
        </Button>
      </MarketingPageHero>

      <section className="border-b border-zinc-200/70 bg-background py-20 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-indigo-600 uppercase">
              Core platform
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Built for every step of recurring billing
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              From the first plan you publish to the payment that lands in your
              account, Ledgerly keeps the details organized and your team in
              control.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.title}
                  className="group flex flex-col p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-950/5"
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
                  <ul className="mt-5 flex-1 space-y-2.5 border-t border-zinc-100 pt-5">
                    {feature.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2 text-sm text-zinc-700"
                      >
                        <Check className="mt-0.5 size-4 shrink-0 text-indigo-600" />
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </Card>
              );
            })}
          </div>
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
            <p className="text-xs font-semibold tracking-[0.16em] text-indigo-300 uppercase">
              Beyond the basics
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              The operational details, handled
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              The small details that keep billing teams busy are built in from
              day one, so nothing slips through the cracks as you grow.
            </p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {additionalCapabilities.map((capability) => {
              const Icon = capability.icon;
              return (
                <div
                  key={capability.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-indigo-500/15 text-indigo-300">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold tracking-tight text-white">
                    {capability.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {capability.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
