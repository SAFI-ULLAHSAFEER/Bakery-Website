"use client";

import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { setLenis, getLenis } from "@/lib/lenis-store";

export function SmoothScroll() {
  const pathname = usePathname();

  /* ── Create Lenis once on mount ── */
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

  /* ── Scroll to top on every route change ── */
  useEffect(() => {
    const lenis = getLenis() as unknown as {
      scrollTo?: (target: number, opts?: Record<string, unknown>) => void;
    } | null;

    if (lenis?.scrollTo) {
      // immediate + force bypasses any easing so it snaps instantly
      lenis.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname]);

  return null;
}
