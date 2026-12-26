import { Building2, Check, ChevronsUpDown } from "lucide-react";

import { Reveal } from "./reveal";

const BUSINESSES = [
  { name: "Acme Software Ltd", role: "Owner", current: true },
  { name: "Nimbus Hosting", role: "Admin", current: false },
];

/** A static picture of the top bar's merchant switcher, open. Not interactive. */
function SwitcherPicture() {
  return (
    <div
      data-reveal
      aria-hidden
      className="rounded-lg border bg-background p-3 shadow-xs sm:p-4"
    >
      <div className="flex h-11 items-center gap-2 border-b px-1 pb-3">
        <span className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-2 text-sm font-medium text-accent-foreground">
          <span className="flex size-6 items-center justify-center rounded bg-background/60">
            <Building2 className="size-3.5" />
          </span>
          Acme Software Ltd
          <ChevronsUpDown className="size-4 opacity-60" />
        </span>
      </div>
      <div className="mt-2 w-full max-w-72 rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
        <p className="px-2 py-1.5 text-xs text-muted-foreground">
          Your businesses
        </p>
        {BUSINESSES.map((b) => (
          <div
            key={b.name}
            className={`flex items-center gap-2 rounded-sm px-2 py-2 text-sm ${b.current ? "bg-accent text-accent-foreground" : ""}`}
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate">{b.name}</span>
              <span className="text-xs text-muted-foreground">{b.role}</span>
            </span>
            {b.current && <Check className="size-4 text-primary" />}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Teams() {
  return (
    <section className="border-y bg-muted/40">
      <Reveal className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div data-reveal className="max-w-md">
          <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl">
            One login for every business you run.
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Switch between businesses from the top bar. Owners manage the team;
            admins run the billing.
          </p>
        </div>
        <SwitcherPicture />
      </Reveal>
    </section>
  );
}
