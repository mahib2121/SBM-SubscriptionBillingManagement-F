"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";

/**
 * The billing cycle animation (UI_REDESIGN.md 3.3). From 1024px, without reduced motion, the
 * stacked steps are swapped for the stage, which is pinned and driven by one scrubbed timeline.
 * Everywhere else (and without JS) the static steps stay, each in its finished state.
 * The section id lives on the <section> outside this component, so anchors are not moved.
 */
export function CycleMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const q = gsap.utils.selector(root);
          // The static steps stay in the page for screen readers; the stage is aria-hidden.
          const staticList = q("[data-cycle-static]")[0];
          staticList?.classList.add("sr-only");
          gsap.set(q("[data-cycle-stage]"), { display: "grid" });

          // Initial state: step 1.
          gsap.set(q("[data-cycle-text]"), { autoAlpha: 0, y: 12 });
          gsap.set(q("[data-cycle-text='1']"), { autoAlpha: 1, y: 0 });
          gsap.set(q("[data-cycle-on='2'], [data-cycle-on='4']"), {
            autoAlpha: 0,
          });
          gsap.set(q("[data-cycle-off='2'], [data-cycle-off='4']"), {
            autoAlpha: 1,
          });
          gsap.set(q("[data-cycle-block='3'], [data-cycle-block='4']"), {
            autoAlpha: 0,
            y: 12,
          });
          gsap.set(q("[data-cycle-stage] [data-mrr-line]"), {
            clipPath: "inset(0% 100% 0% 0%)",
          });
          gsap.set(q("[data-cycle-dot]"), { scale: 0.6, autoAlpha: 0.35 });
          gsap.set(q("[data-cycle-dot='1']"), { scale: 1, autoAlpha: 1 });

          const tl = gsap.timeline({
            defaults: { ease: "power1.inOut", duration: 0.5 },
            scrollTrigger: {
              trigger: q("[data-cycle-pin]")[0],
              pin: true,
              start: "top top+=64",
              end: "+=200%",
              scrub: 0.5,
            },
          });

          const toStep = (n: number, at: number) => {
            tl.to(
              q(`[data-cycle-text='${n - 1}']`),
              { autoAlpha: 0, y: -12 },
              at,
            );
            tl.to(
              q(`[data-cycle-text='${n}']`),
              { autoAlpha: 1, y: 0 },
              at + 0.15,
            );
            tl.to(q(`[data-cycle-dot='${n}']`), { scale: 1, autoAlpha: 1 }, at);
          };

          // 2. Trial ends: Trialing -> Active.
          toStep(2, 0.5);
          tl.to(q("[data-cycle-off='2']"), { autoAlpha: 0 }, 0.5);
          tl.to(q("[data-cycle-on='2']"), { autoAlpha: 1 }, 0.6);
          // 3. Invoice sent: the invoice appears, Open.
          toStep(3, 1.5);
          tl.to(q("[data-cycle-block='3']"), { autoAlpha: 1, y: 0 }, 1.6);
          // 4. Paid: Open -> Paid, MRR rises.
          toStep(4, 2.5);
          tl.to(q("[data-cycle-off='4']"), { autoAlpha: 0 }, 2.5);
          tl.to(q("[data-cycle-on='4']"), { autoAlpha: 1 }, 2.6);
          tl.to(q("[data-cycle-block='4']"), { autoAlpha: 1, y: 0 }, 2.6);
          tl.to(
            q("[data-cycle-stage] [data-mrr-line]"),
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6 },
            2.8,
          );
          tl.to({}, { duration: 0.3 }); // a short hold on the finished card before unpinning

          return () => staticList?.classList.remove("sr-only");
        },
      );
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
