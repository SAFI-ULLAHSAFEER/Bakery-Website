"use client";

/**
 * ScrollIndicator — animated bar-topas.ch style scroll prompt
 * Shows a pulsing dot on a vertical line with text, fades out after first scroll
 */

import { useEffect, useRef } from "react";

export function ScrollIndicator({ label = "SCROLL" }: { label?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onScroll = () => {
      if (window.scrollY > 80) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="flex flex-col items-center gap-1.5 transition-opacity duration-500"
      style={{ opacity: 1 }}
    >
      <span className="text-[9px] font-extrabold uppercase tracking-[0.38em] text-laam-sand/80">
        {label}
      </span>
      <div className="scroll-indicator-line">
        <span className="scroll-indicator-dot" />
      </div>
    </div>
  );
}
