import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

import { MONTHS_SHORT, MRR_SERIES, SAMPLE } from "../sample-data";
import { bdt, Row } from "./product-pictures";
import { Reveal } from "./reveal";

const HISTORY = [
  { what: "Paused until the next period", who: "Rahim Uddin", when: "1 Nov 2026" },
  { what: "Resumed", who: "Nusrat Jahan", when: "26 Nov 2026" },
  { what: "December invoice paid", who: bdt(SAMPLE.total), when: "4 Dec 2026" },
];

function CardText({ title, text, className }: { title: string; text: string; className?: string }) {
  return (
    <div className={cn("max-w-md", className)}>
      <h3 className="home-card__title text-2xl font-semibold tracking-tight">{title}</h3>
      <p className="home-card__desc mt-2 text-base text-pretty text-muted-foreground">{text}</p>
    </div>
  );
}

function InvoicesCard() {
  return (
    <div data-reveal className="flex lg:col-span-6">
      <article className="home-card flex w-full flex-col justify-between gap-8 bg-card p-6 text-card-foreground sm:p-8">
        <div className="home-card__shine" aria-hidden />
        <div className="home-card__glow" aria-hidden />
        <div className="relative z-10 flex flex-1 flex-col justify-between gap-8">
          <CardText
            title="Invoices"
            text="Numbered, with VAT worked out, ready as a PDF and with a link your customer can pay by card."
          />
          <div className="rounded-lg border bg-background p-5 shadow-xs">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-sm">{SAMPLE.invoiceNumber}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {SAMPLE.customer}, due {SAMPLE.due}
                </p>
              </div>
              <StatusBadge status="PAID" />
            </div>
            <div className="mt-4 space-y-1.5 border-t pt-3">
              <Row label={`${SAMPLE.plan}, December`} value={bdt(SAMPLE.price)} />
              <Row label={`VAT ${SAMPLE.vatRate}`} value={bdt(SAMPLE.vat)} />
            </div>
            <Row label="Total" value={bdt(SAMPLE.total)} strong className="mt-3 border-t pt-3 text-base" />
          </div>
        </div>
      </article>
    </div>
  );
}

function SubscriptionsCard() {
  return (
    <div data-reveal className="flex lg:col-span-6">
      <article className="home-card flex w-full flex-col justify-between gap-8 bg-card p-6 text-card-foreground sm:p-8">
        <div className="home-card__shine" aria-hidden />
        <div className="home-card__glow" aria-hidden />
        <div className="relative z-10 flex flex-1 flex-col justify-between gap-8">
          <CardText
            title="Subscriptions"
            text="Pause, resume or cancel, now or at the end of the period. Every change is on the record."
          />
          <div>
            <p className="font-medium">Padma Coaching</p>
            <ol className="mt-3 divide-y border-t">
              {HISTORY.map((h) => (
                <li key={h.what} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 py-3 text-sm">
                  <span className="font-medium">{h.what}</span>
                  <span className="tabular text-muted-foreground">{h.when}</span>
                  <span className="tabular text-muted-foreground">{h.who}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </article>
    </div>
  );
}

/**
 * Always drawn on the dark palette: the `dark` class re-points every colour token inside it,
 * so it stays on tokens and reads as the one inverted surface on a light page.
 */
function RevenueCard() {
  const max = Math.max(...MRR_SERIES);
  const first = MRR_SERIES[0];
  const last = MRR_SERIES[MRR_SERIES.length - 1];
  return (
    <div data-reveal className="lg:col-span-12">
      <article className="home-card dark bg-background p-6 text-foreground sm:p-8">
        <div className="home-card__shine" aria-hidden />
        <div className="home-card__glow" aria-hidden />
        <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <CardText
              title="Revenue"
              text="Monthly recurring revenue, churn and upcoming renewals, calculated from your real subscriptions."
            />
            <p className="tabular mt-8 text-4xl font-semibold tracking-tight sm:text-5xl">
              {bdt(SAMPLE.mrrAfter)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              a month, with 13 renewals in the next 30 days
            </p>
          </div>
          <figure className="lg:col-span-7">
            <div
              role="img"
              aria-label={`MRR by month in 2026, from ${bdt(String(first * 1000))} in January to ${bdt(String(last * 1000))} in December`}
              className="grid h-44 grid-cols-12 items-end gap-1.5 sm:gap-2"
            >
              {MRR_SERIES.map((v, i) => (
                <div
                  key={MONTHS_SHORT[i]}
                  className={cn(
                    "rounded-t-sm",
                    i === MRR_SERIES.length - 1 ? "bg-primary" : "bg-primary/30",
                  )}
                  style={{ height: `${(v / max) * 100}%` }}
                />
              ))}
            </div>
            <div aria-hidden className="mt-2 grid grid-cols-12 gap-1.5 text-center text-xs text-muted-foreground sm:gap-2">
              {MONTHS_SHORT.map((m, i) => (
                <span key={m} className={cn(i === 11 && "text-foreground")}>
                  {m}
                </span>
              ))}
            </div>
          </figure>
        </div>
      </article>
    </div>
  );
}

export function Features() {
  return (
    <section id="features" className="scroll-mt-16">
      <Reveal className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
        <h2
          data-reveal
          className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          Everything between the plan and the payment.
        </h2>
        <div className="mt-10 grid items-stretch gap-5 lg:mt-12 lg:grid-cols-12">
          <InvoicesCard />
          <SubscriptionsCard />
          <RevenueCard />
        </div>
      </Reveal>
    </section>
  );
}
