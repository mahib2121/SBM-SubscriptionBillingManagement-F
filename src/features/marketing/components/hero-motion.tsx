"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Hero load motion (UI_REDESIGN.md 3.4): the invoice rises 16px and the MRR line draws once,
 * 0.7s in total. Only the visual moves; the headline is never hidden.
 */
export function HeroMotion({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
        tl.from(root.current, { y: 16, autoAlpha: 0, duration: 0.45 });
        tl.fromTo(
          "[data-mrr-line]",
          { clipPath: "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.35, ease: "power1.inOut", clearProps: "clipPath" },
          0.3,
        );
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
