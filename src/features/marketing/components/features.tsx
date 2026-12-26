import { Download, Link2, Pause, Play, X } from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";

import { Reveal } from "./reveal";

import { SAMPLE } from "../sample-data";
import { bdt, MrrLine } from "./product-pictures";

const HISTORY = [
  {
    what: "Paused until the next period",
    who: "Rahim Uddin",
    when: "12 Nov 2026",
  },
  { what: "Resumed", who: "Nusrat Jahan", when: "26 Nov 2026" },
  {
    what: "Plan changed to Pro Monthly",
    who: "Rahim Uddin",
    when: "1 Dec 2026",
  },
];

const INVOICES = [
  {
    number: "LDG-2026-0042",
    customer: SAMPLE.customer,
    status: "PAID",
    total: "2875.00",
  },
  {
    number: "LDG-2026-0041",
    customer: "Sundarban Foods",
    status: "OPEN",
    total: "1380.00",
  },
  {
    number: "LDG-2026-0040",
    customer: "Meghna Clinic",
    status: "OVERDUE",
    total: "4025.00",
  },
];

// Soonest first, as on the dashboard.
const RENEWALS = [
  { customer: SAMPLE.customer, on: "1 Jan 2027", amount: SAMPLE.price },
  { customer: "Sundarban Foods", on: "2 Jan 2027", amount: "1200.00" },
  { customer: "Meghna Clinic", on: "9 Jan 2027", amount: "27000.00" },
];

function FeatureText({ title, text }: { title: string; text: string }) {
  return (
    <div data-reveal className="max-w-md">
      <h3 className="text-2xl font-medium tracking-tight">{title}</h3>
      <p className="mt-3 text-base text-muted-foreground">{text}</p>
    </div>
  );
}

/** A non-interactive button lookalike inside a product picture. */
function FakeButton({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-md border bg-background px-3 text-sm [&_svg]:size-4 [&_svg]:text-muted-foreground">
      {children}
    </span>
  );
}

function SubscriptionsPicture() {
  return (
    <div data-reveal className="rounded-lg border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-medium tracking-tight">{SAMPLE.customer}</p>
          <p className="mt-1 text-sm text-muted-foreground">{SAMPLE.plan}</p>
        </div>
        <StatusBadge status="ACTIVE" />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" aria-hidden>
        <FakeButton>
          <Pause /> Pause
        </FakeButton>
        <FakeButton>
          <Play /> Resume
        </FakeButton>
        <FakeButton>
          <X /> Cancel at period end
        </FakeButton>
      </div>
      <ol className="mt-5 space-y-3 border-t pt-4">
        {HISTORY.map((h) => (
          <li
            key={h.what}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 text-sm"
          >
            <span>{h.what}</span>
            <span className="tabular text-muted-foreground">{h.when}</span>
            <span className="text-muted-foreground">{h.who}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function InvoicesPicture() {
  return (
    <div
      data-reveal
      className="overflow-hidden rounded-lg border bg-card shadow-xs"
    >
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-muted-foreground">
          <tr>
            <th className="px-3 py-2.5 font-medium sm:px-4">Number</th>
            <th className="hidden px-3 py-2.5 font-medium sm:table-cell sm:px-4">
              Customer
            </th>
            <th className="px-3 py-2.5 font-medium sm:px-4">Status</th>
            <th className="px-3 py-2.5 text-right font-medium sm:px-4">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {INVOICES.map((inv) => (
            <tr key={inv.number} className="border-t">
              <td className="px-3 py-3 font-mono whitespace-nowrap sm:px-4">
                {inv.number}
              </td>
              <td className="hidden px-3 py-3 sm:table-cell sm:px-4">
                {inv.customer}
              </td>
              <td className="px-3 py-3 sm:px-4">
                <StatusBadge status={inv.status} />
              </td>
              <td className="tabular px-3 py-3 text-right whitespace-nowrap sm:px-4">
                {bdt(inv.total)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div
        className="flex flex-wrap gap-2 border-t bg-muted/30 px-4 py-3"
        aria-hidden
      >
        <FakeButton>
          <Download /> Download PDF
        </FakeButton>
        <FakeButton>
          <Link2 /> Copy payment link
        </FakeButton>
      </div>
    </div>
  );
}

function RevenuePicture() {
  return (
    <div
      data-reveal
      className="grid overflow-hidden rounded-lg border bg-card shadow-xs lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
    >
      <div className="p-5 sm:p-6">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-sm text-muted-foreground">MRR</dt>
            <dd className="tabular mt-1 text-lg font-semibold tracking-tight sm:text-xl">
              {bdt(SAMPLE.mrrAfter)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Churn</dt>
            <dd className="tabular mt-1 text-lg font-semibold tracking-tight sm:text-xl">
              1 this month
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Renewals</dt>
            <dd className="tabular mt-1 text-lg font-semibold tracking-tight sm:text-xl">
              13 in 30 days
            </dd>
          </div>
        </dl>
        <MrrLine className="mt-6 h-24" />
      </div>
      <div className="border-t p-5 sm:p-6 lg:border-t-0 lg:border-l">
        <p className="text-sm font-medium">Upcoming renewals</p>
        <ul className="mt-3 divide-y">
          {RENEWALS.map((r) => (
            <li
              key={r.customer}
              className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
            >
              <span className="min-w-0">
                <span className="block truncate">{r.customer}</span>
                <span className="tabular text-muted-foreground">{r.on}</span>
              </span>
              <span className="tabular whitespace-nowrap">{bdt(r.amount)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Features() {
  return (
    <section id="features" className="scroll-mt-16">
      <Reveal className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <h2
          data-reveal
          className="mb-12 max-w-2xl text-3xl font-medium tracking-tight text-balance sm:text-4xl"
        >
          Everything between the plan and the payment.
        </h2>
        <div className="space-y-20 lg:space-y-24">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
            <FeatureText
              title="Subscriptions"
              text="Pause, resume or cancel, now or at the end of the period. Every change is on the record."
            />
            <SubscriptionsPicture />
          </div>
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
            <div className="lg:order-2">
              <FeatureText
                title="Invoices"
                text="Numbered, with VAT worked out, ready as a PDF and with a link your customer can pay by card."
              />
            </div>
            <InvoicesPicture />
          </div>
          <div className="space-y-8">
            <FeatureText
              title="Revenue"
              text="MRR, churn and upcoming renewals, calculated from your real subscriptions."
            />
            <RevenuePicture />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
