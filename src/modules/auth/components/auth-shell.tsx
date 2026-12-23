import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, BarChart3, FileText, Repeat2, ShieldCheck } from "lucide-react";

const highlights = [
  {
    icon: Repeat2,
    title: "Recurring billing on autopilot",
    description: "Trials, renewals and period-end cancellations handled consistently.",
  },
  {
    icon: FileText,
    title: "Invoices your customers understand",
    description: "Tax-ready invoices with clear line items, due dates and payment links.",
  },
  {
    icon: BarChart3,
    title: "Revenue you can actually see",
    description: "MRR, active subscriptions and overdue balances on one focused dashboard.",
  },
];

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-zinc-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #818cf8 0, transparent 38%), radial-gradient(circle at 85% 75%, #38bdf8 0, transparent 36%)",
          }}
        />
        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-500 text-sm font-bold shadow-lg shadow-indigo-950/40">
            L
          </span>
          <span className="text-[17px] font-semibold tracking-tight">Ledgerly</span>
        </Link>

        <div className="relative max-w-lg">
          <p className="text-xs font-semibold tracking-[0.18em] text-indigo-300 uppercase">
            Subscription billing, simplified
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.15] tracking-tight xl:text-[2.75rem]">
            Run recurring revenue with clarity and control.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">
            Plans, customers, invoices and payments in one calm workspace built
            for modern SaaS teams.
          </p>

          <div className="mt-10 space-y-5">
            {highlights.map((item) => (
              <div key={item.title} className="flex gap-3.5">
                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  <item.icon className="size-4 text-indigo-300" />
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-100">{item.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-zinc-500">
          <ShieldCheck className="size-3.5" />
          Multi-tenant isolation and role-based access built in
        </div>
      </aside>

      <main className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-[400px]">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-2.5 text-zinc-950 lg:hidden"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
              L
            </span>
            <span className="text-[17px] font-semibold tracking-tight">Ledgerly</span>
          </Link>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-950">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>

          <div className="mt-8">{children}</div>

          {footer ? (
            <div className="mt-7 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          ) : null}

          <p className="mt-10 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ArrowUpRight className="size-3.5" />
            Secure merchant workspace
          </p>
        </div>
      </main>
    </div>
  );
}
