"use client";

import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { setLenis } from "@/lib/lenis-store";

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let frame = 0;
    let lenis: import("lenis").default | null = null;

    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        anchors: true,
        touchMultiplier: 1.4,
      });
      setLenis(lenis);

      const raf = (time: number) => {
        lenis?.raf(time);
        frame = window.requestAnimationFrame(raf);
      };
      frame = window.requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      setLenis(null);
      lenis?.destroy();
    };
  }, []);

  return null;
}
