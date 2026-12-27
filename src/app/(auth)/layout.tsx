import { ArrowLeft, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CustomerRegister, PayPhone } from "@/features/marketing/components/hero";

/**
 * Login, register and onboarding.
 * Left: keeps the frosted AuthCard + orbiting blue border and existing form unchanged,
 * adding only the "Back to website" link and minimal footer.
 * Right: deep-navy showcase matching the reference with the floating Invoice Ticket Pass,
 * dark Customer Register window, and floating Outstanding / MRR mini-card.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-12">
      {/* Left column: form */}
      <div className="flex flex-col px-4 py-4 sm:px-8 lg:col-span-5 xl:col-span-5">
        <header className="flex h-10 items-center justify-between gap-3">
          <Brand href="/" />
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              <span className="hidden sm:inline">Back to website</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">{children}</div>
        </div>

        <footer className="flex items-center justify-center gap-2 pb-1 text-[11px] text-muted-foreground">
          <Link href="/#questions" className="transition-colors hover:text-foreground">
            Privacy Policy
          </Link>
          <span aria-hidden>·</span>
          <Link href="/#pricing" className="transition-colors hover:text-foreground">
            Terms
          </Link>
          <span aria-hidden>·</span>
          <Link href="/#questions" className="transition-colors hover:text-foreground">
            Contact Support
          </Link>
        </footer>
      </div>

      {/* Right column: deep-navy live workspace showcase */}
      <aside
        aria-hidden
        className="relative hidden overflow-hidden border-l border-[#16283d] bg-[#08101a] text-white lg:col-span-7 lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-8 lg:py-10 xl:px-12"
      >
        {/* Subtle blueprint grid + ambient #2336C9 glows */}
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "linear-gradient(rgba(56,163,232,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(56,163,232,0.08) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(600px circle at 72% 24%, rgba(35,54,201,0.38), transparent 60%), radial-gradient(500px circle at 24% 85%, rgba(35,54,201,0.24), transparent 65%)",
          }}
        />

        <div className="relative z-10 flex w-full max-w-[44rem] flex-col items-center gap-6">
          {/* Top eyebrow */}
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-medium tracking-[0.2em] text-[#9eb4cc] uppercase">
              Automated Subscription Ledger
            </span>
            <span className="rounded-full border border-[#2d4a66] bg-[#102030]/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-[#8dc7ef] uppercase">
              Live Workspace
            </span>
          </div>

          {/* Browser-frame mock holding the floating Invoice Ticket Pass */}
          <div className="relative w-full">
            <div className="mx-auto w-[90%] rounded-2xl border border-[#1d344c] bg-[#0b1622]/75 px-6 pt-3 pb-7 shadow-2xl backdrop-blur-md">
              <div className="mb-4 flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#334c66]" />
                <span className="size-2 rounded-full bg-[#334c66]" />
                <span className="size-2 rounded-full bg-[#334c66]" />
              </div>
              <div className="flex justify-center">
                <PayPhone className="w-full max-w-[16.5rem]" />
              </div>
            </div>
          </div>

          {/* Dark Customer Register with overlapping floating KPI mini-card */}
          <div className="relative -mt-3 w-full">
            <div className="dark overflow-hidden rounded-xl border border-[#1f364e] bg-[#0d1926]/90 shadow-2xl backdrop-blur-md">
              <CustomerRegister />
            </div>

            {/* Floating mini KPI badge overlapping bottom-left */}
            <div className="pointer-events-none absolute -bottom-4 -left-4 hidden rounded-xl border border-[#25405c] bg-[#0d1926]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md xl:block">
              <p className="text-[10px] font-medium text-[#8fa7c0]">
                Total Outstanding
              </p>
              <p className="tabular mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-[#f3c677]">
                <span>BDT 4,025.00</span>
                <TriangleAlert className="size-3.5 text-[#f3c677]" aria-hidden />
              </p>
              <div className="my-1.5 h-px bg-[#1f364e]" />
              <p className="text-[10px] font-medium text-[#8fa7c0]">MRR</p>
              <p className="tabular text-xs font-semibold text-[#4ad991]">
                +24.5%
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
