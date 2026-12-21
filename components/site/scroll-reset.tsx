"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getLenis } from "@/lib/lenis-store";

/**
 * Scrolls to the top of the page on every route change.
 * Works with both native scroll and Lenis smooth scroll.
 * Place this inside every page that needs to start at the top.
 */
export function ScrollReset() {
  const pathname = usePathname();

  useEffect(() => {
    // Try Lenis first — it owns the scroll position when active
    const lenis = getLenis() as unknown as {
      scrollTo?: (target: number, opts?: Record<string, unknown>) => void;
      raf?: (time: number) => void;
    } | null;

    if (lenis?.scrollTo) {
      lenis.scrollTo(0, { immediate: true, force: true });
    } else {
      // Fallback: native scroll — works when Lenis is not loaded yet
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname]);

  return null;
}
