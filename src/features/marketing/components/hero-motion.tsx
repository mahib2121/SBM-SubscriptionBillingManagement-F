"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";

/** Hero load motion: the register rises 16px once. Only the picture moves; the headline is never hidden. */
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
        gsap.from(root.current, { y: 16, autoAlpha: 0, duration: 0.5, ease: "power2.out" });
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
