import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function MarketingPageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-zinc-200/70 bg-gradient-to-b from-white via-white to-background">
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

      <div className="relative mx-auto w-full max-w-7xl px-4 pt-16 pb-16 sm:px-6 sm:pt-20 sm:pb-20 lg:px-8 lg:pt-24 lg:pb-24">
        <div className="mx-auto max-w-3xl text-center">
          <Badge
            variant="outline"
            className="gap-1.5 border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700"
          >
            <Sparkles className="size-3.5" />
            {eyebrow}
          </Badge>

          <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-zinc-950 sm:text-5xl">
            {title}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
            {description}
          </p>

          {children ? (
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              {children}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
