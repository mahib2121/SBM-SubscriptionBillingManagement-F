import { StatusBadge } from "@/components/shared/status-badge";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

import { linePath, MRR_SERIES, SAMPLE } from "../sample-data";

const bdt = (amount: string) => formatMoney(amount, SAMPLE.currency);

/** One label/value row with the value right-aligned in tabular figures. */
function Row({
  label,
  value,
  strong,
  className,
}: {
  label: React.ReactNode;
  value: string;
  strong?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-4 text-sm",
        className,
      )}
    >
      <span className={strong ? "font-medium" : "text-muted-foreground"}>
        {label}
      </span>
      <span className={cn("tabular", strong && "font-semibold")}>{value}</span>
    </div>
  );
}

/** The invoice as the app shows it: number, customer, line, VAT and total. */
export function InvoicePaper({
  status = "PAID",
  className,
  footer,
}: {
  status?: string;
  className?: string;
  footer?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-5 text-card-foreground shadow-xs sm:p-6",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Invoice</p>
          <p className="mt-1 font-mono text-base">{SAMPLE.invoiceNumber}</p>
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
              <span className="tabular block text-xs sm:inline sm:pl-2">
                {SAMPLE.period}
              </span>
            </span>
          }
          value={bdt(SAMPLE.price)}
        />
        <Row label={`VAT ${SAMPLE.vatRate}`} value={bdt(SAMPLE.vat)} />
      </div>
      <Row
        label="Total"
        value={bdt(SAMPLE.total)}
        strong
        className="mt-4 border-t pt-4 text-base"
      />
      {footer}
    </div>
  );
}

/** Small MRR line. `data-mrr-line` (on the svg) is the hook for the draw-on animation, a left-to-right clip-path wipe. */
export function MrrLine({
  className,
  series = MRR_SERIES,
}: {
  className?: string;
  series?: readonly number[];
}) {
  const d = linePath(series, 240, 64);
  return (
    <svg
      data-mrr-line
      viewBox="0 0 240 64"
      preserveAspectRatio="none"
      className={cn("h-16 w-full overflow-visible", className)}
      aria-hidden
    >
      <path
        d="M0 63.5 H240"
        className="stroke-border"
        strokeWidth="1"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={d}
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

/** The MRR strip that closes the hero invoice: the paid invoice, and the revenue it adds to. */
export function MrrStrip() {
  return (
    <div
      data-hero-mrr
      className="-mx-5 mt-5 -mb-5 border-t bg-muted/50 px-5 pt-4 pb-5 sm:-mx-6 sm:-mb-6 sm:px-6"
    >
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="text-muted-foreground">MRR, last 12 months</span>
        <span className="tabular font-medium">{bdt(SAMPLE.mrrAfter)}</span>
      </div>
      <MrrLine className="mt-3 h-14" />
    </div>
  );
}

export { bdt, Row };
