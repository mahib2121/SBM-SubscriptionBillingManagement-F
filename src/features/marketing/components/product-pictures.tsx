import { StatusBadge } from "@/components/shared/status-badge";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

import { linePath, MRR_SERIES, SAMPLE } from "../sample-data";

const bdt = (amount: string) => formatMoney(amount, SAMPLE.currency);

/** One label/value row with the value right-aligned in tabular figures. */
function Row({ label, value, strong, className }: { label: React.ReactNode; value: string; strong?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4 text-sm", className)}>
      <span className={strong ? "font-medium" : "text-muted-foreground"}>{label}</span>
      <span className={cn("tabular", strong && "font-semibold")}>{value}</span>
    </div>
  );
}

/** The invoice as the app shows it: number, customer, line, VAT and total. */
export function InvoicePaper({ status = "PAID", className }: { status?: string; className?: string }) {
  return (
    <div className={cn("rounded-lg border bg-card p-5 text-card-foreground shadow-xs sm:p-6", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Invoice</p>
          <p className="tabular mt-1 font-semibold tracking-tight">{SAMPLE.invoiceNumber}</p>
        </div>
        <StatusBadge status={status} />
      </div>
      <dl className="mt-5 grid grid-cols-3 gap-4 text-sm">
        <div>
          <dt className="text-muted-foreground">Billed to</dt>
          <dd className="mt-1 font-medium">{SAMPLE.customer}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Issued</dt>
          <dd className="tabular mt-1">{SAMPLE.issued}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Due</dt>
          <dd className="tabular mt-1">{SAMPLE.due}</dd>
        </div>
      </dl>
      <div className="mt-5 space-y-2 border-t pt-4">
        <Row
          label={
            <span>
              <span className="font-medium text-foreground">{SAMPLE.plan}</span>
              <span className="tabular block text-xs sm:inline sm:pl-2">{SAMPLE.period}</span>
            </span>
          }
          value={bdt(SAMPLE.price)}
        />
        <Row label={`VAT ${SAMPLE.vatRate}`} value={bdt(SAMPLE.vat)} />
      </div>
      <Row label="Total" value={bdt(SAMPLE.total)} strong className="mt-4 border-t pt-4 text-base" />
    </div>
  );
}

/** Small MRR line. `data-mrr-line` is the hook for the draw-on animation. */
export function MrrLine({ className, series = MRR_SERIES }: { className?: string; series?: readonly number[] }) {
  const d = linePath(series, 240, 64);
  return (
    <svg viewBox="0 0 240 64" preserveAspectRatio="none" className={cn("h-16 w-full overflow-visible", className)} aria-hidden>
      <path d="M0 63.5 H240" className="stroke-border" strokeWidth="1" fill="none" vectorEffect="non-scaling-stroke" />
      <path
        data-mrr-line
        d={d}
        pathLength={1}
        className="stroke-primary"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function MrrCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-lg border bg-card p-5 text-card-foreground shadow-xs", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-muted-foreground">MRR</p>
        <p className="text-xs text-muted-foreground">Last 12 months</p>
      </div>
      <p className="tabular mt-1 text-xl font-semibold tracking-tight">{bdt(SAMPLE.mrrAfter)}</p>
      <MrrLine className="mt-4" />
    </div>
  );
}

export { bdt, Row };
