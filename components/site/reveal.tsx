"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Tiny scroll-reveal observer — replaces the old GSAP/ScrollTrigger stack.
 * Adds `.is-in` to every `[data-reveal]` element once it scrolls into view.
 */
export function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!elements.length) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const timers: number[] = [];
    const show = (el: HTMLElement) => {
      el.classList.add("is-in");
      if (el.style.getPropertyValue("--d")) {
        timers.push(
          window.setTimeout(() => el.style.setProperty("--d", "0ms"), 1500),
        );
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          show(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [pathname]);

  return null;
}
