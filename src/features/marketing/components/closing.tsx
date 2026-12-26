import { Suspense } from "react";

import { AccountActions, GuestActions } from "./account-actions";
import { Reveal } from "./reveal";

export function Closing() {
  return (
    <section className="border-t">
      <Reveal>
        <div
          data-reveal
          className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-20 sm:px-6 md:flex-row md:items-center md:justify-between lg:py-24"
        >
          <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">
            Set up your first plan today.
          </h2>
          <Suspense fallback={<GuestActions variant="primary" />}>
            <AccountActions variant="primary" />
          </Suspense>
        </div>
      </Reveal>
    </section>
  );
}
