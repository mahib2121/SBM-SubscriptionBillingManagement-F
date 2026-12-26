"use client";

import Lenis from "lenis";
import { useEffect } from "react";

import "lenis/dist/lenis.css";

import { gsap, ScrollTrigger } from "@/lib/gsap";

/** Marketing pages only. Lenis runs on GSAP's ticker so ScrollTrigger and the scroll never drift apart. */
export function SmoothScroll() {
  useEffect(() => {
    // Lenis honours prefers-reduced-motion by itself (respectReducedMotion is on by default).
    const lenis = new Lenis({ anchors: { offset: -72 }, autoToggle: true, stopInertiaOnNavigate: true });
    const raf = (time: number) => lenis.raf(time * 1000);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33); // GSAP's default
      lenis.destroy();
    };
  }, []);

  return null;
}
