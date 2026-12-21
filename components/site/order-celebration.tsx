"use client";

import { useEffect } from "react";
import { afterIntro } from "@/lib/after-intro";

export function OrderCelebration() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scope = document.querySelector<HTMLElement>("[data-celebrate-scope]");
    const icon = document.querySelector<HTMLElement>("[data-celebrate-icon]");
    if (!scope || !icon) return;

    let cancelled = false;
    const bits: HTMLElement[] = [];

    const stopIntro = afterIntro(() => {
      void (async () => {
        try {
          const { gsap } = await import("gsap");
          if (cancelled) return;

          const iconRect = icon.getBoundingClientRect();
          const scopeRect = scope.getBoundingClientRect();
          const cx = iconRect.left - scopeRect.left + iconRect.width / 2;
          const cy = iconRect.top - scopeRect.top + iconRect.height / 2;
          const colors = ["#e3a33c", "#d6a23a", "#a8322d", "#5b6b45", "#faf5ec"];

          gsap.fromTo(
            icon,
            { scale: 0.2, rotate: -32, opacity: 0 },
            { scale: 1, rotate: 0, opacity: 1, duration: 0.9, ease: "elastic.out(1, 0.55)" },
          );

          for (let i = 0; i < 22; i += 1) {
            const bit = document.createElement("i");
            bit.className = "celebrate-bit";
            bit.setAttribute("aria-hidden", "true");
            bit.style.background = colors[i % colors.length];
            scope.appendChild(bit);
            bits.push(bit);

            const angle = (Math.PI * 2 * i) / 22 + Math.random() * 0.5;
            const distance = 70 + Math.random() * 130;
            const size = 4 + Math.random() * 5;
            gsap.set(bit, {
              x: cx,
              y: cy,
              width: size,
              height: size * (Math.random() > 0.5 ? 1 : 1.7),
              borderRadius: Math.random() > 0.45 ? 999 : 1.5,
              opacity: 0.95,
            });
            gsap.to(bit, {
              x: cx + Math.cos(angle) * distance,
              y: cy + Math.sin(angle) * distance * 0.72 + 46,
              rotate: Math.random() * 420 - 210,
              opacity: 0,
              duration: 1.1 + Math.random() * 0.55,
              ease: "power2.out",
              delay: 0.24 + Math.random() * 0.18,
              onComplete: () => bit.remove(),
            });
          }

          const stamp = scope.querySelector<HTMLElement>("[data-order-stamp]");
          if (stamp) {
            gsap.fromTo(
              stamp,
              { scale: 2.2, rotate: -12, opacity: 0 },
              {
                scale: 1,
                rotate: 0,
                opacity: 1,
                duration: 0.75,
                ease: "back.out(2.4)",
                delay: 0.4,
                clearProps: "transform,opacity",
              },
            );
          }
        } catch {
          /* static success state is fine */
        }
      })();
    });

    return () => {
      cancelled = true;
      stopIntro();
      bits.forEach((bit) => bit.remove());
    };
  }, []);

  return null;
}
