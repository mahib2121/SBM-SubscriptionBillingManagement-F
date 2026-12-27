"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";

/** Fades its [data-reveal] children up once, when they scroll into view. Without JS or with reduced motion they are simply visible. */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-reveal]", {
          y: 20,
          opacity: 0, // not autoAlpha: visibility:hidden would take links and buttons out of the Tab order
          duration: 0.55,
          ease: "power2.out",
          stagger: 0.07,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: root.current, start: "top 88%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
