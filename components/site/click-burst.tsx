"use client";

import { useEffect } from "react";

const COLORS = ["#f59d2a", "#e3a33c", "#ef6c20", "#fff3cd", "#c0392b", "#f4ece0"];
const SPARKS = 14;

/**
 * Sizzle burst — sparks + expanding ring at the pointer on every click/tap.
 * Vanilla WAAPI (no GSAP), spawned on demand and self-cleaned.
 */
export function ClickBurst() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let host: HTMLDivElement | null = null;
    let last = 0;

    const ensureHost = () => {
      if (!host || !host.isConnected) {
        host = document.createElement("div");
        host.setAttribute("aria-hidden", "true");
        host.style.cssText =
          "position:fixed;inset:0;pointer-events:none;z-index:9990;overflow:hidden;";
        document.body.appendChild(host);
      }
      return host;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("input, textarea, select, option, [contenteditable='true'], [data-no-click-burst]")) {
        return;
      }
      const now = performance.now();
      if (now - last < 70) return;
      last = now;

      const root = ensureHost();
      const x = e.clientX;
      const y = e.clientY;
      const strong = Boolean(target?.closest("button, a, [role='button'], summary"));
      const count = strong ? SPARKS + 4 : SPARKS;

      for (let i = 0; i < count; i++) {
        const size = 4 + Math.random() * 5;
        const spark = document.createElement("span");
        spark.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:${size}px;border-radius:${
          Math.random() > 0.5 ? "50%" : "2px"
        };background:${COLORS[i % COLORS.length]};transform:translate3d(${x - size / 2}px,${
          y - size / 2
        }px,0);will-change:transform,opacity;`;
        root.appendChild(spark);

        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const dist = (strong ? 50 : 38) + Math.random() * 70;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 26;
        const rot = (Math.random() - 0.5) * 540;

        spark
          .animate(
            [
              { transform: `translate3d(${x - size / 2}px,${y - size / 2}px,0) rotate(0deg) scale(1)`, opacity: 1 },
              {
                transform: `translate3d(${x - size / 2 + dx}px,${y - size / 2 + dy}px,0) rotate(${rot}deg) scale(0.2)`,
                opacity: 0,
              },
            ],
            {
              duration: 520 + Math.random() * 280,
              delay: Math.random() * 60,
              easing: "cubic-bezier(0.16, 0.84, 0.44, 1)",
              fill: "forwards",
            },
          )
          .addEventListener("finish", () => spark.remove());
      }

      const ringSize = strong ? 44 : 36;
      const ring = document.createElement("span");
      ring.style.cssText = `position:absolute;left:0;top:0;width:${ringSize}px;height:${ringSize}px;border-radius:50%;border:2px solid #f59d2a;transform:translate3d(${
        x - ringSize / 2
      }px,${y - ringSize / 2}px,0);will-change:transform,opacity;`;
      root.appendChild(ring);
      ring
        .animate(
          [
            {
              transform: `translate3d(${x - ringSize / 2}px,${y - ringSize / 2}px,0) scale(0.4)`,
              opacity: 0.9,
            },
            {
              transform: `translate3d(${x - ringSize / 2}px,${y - ringSize / 2}px,0) scale(3.2)`,
              opacity: 0,
            },
          ],
          { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
        )
        .addEventListener("finish", () => ring.remove());
    };

    window.addEventListener("pointerdown", onDown, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", onDown);
      host?.remove();
    };
  }, []);

  return null;
}
