"use client";

import { useEffect } from "react";
import { afterIntro } from "@/lib/after-intro";

export function DishScene({ label }: { label: string }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = document.querySelector<HTMLElement>("[data-dish-orbit]");
    if (!frame) return;

    const root = document.documentElement;
    const seal = frame.querySelector<HTMLElement>("[data-dish-seal]");
    const injected: HTMLElement[] = [];
    let cancelled = false;
    let timeline: { kill: () => void } | null = null;

    const release = () => {
      root.classList.remove("dish-armed");
      seal?.style.removeProperty("opacity");
    };

    root.classList.add("dish-armed");

    const stopIntro = afterIntro(() => {
      void (async () => {
        try {
          const { gsap } = await import("gsap");
          if (cancelled) return;

          const veil = document.createElement("span");
          veil.className = "dish-wipe";
          veil.setAttribute("aria-hidden", "true");
          const shine = document.createElement("span");
          shine.className = "dish-shine";
          shine.setAttribute("aria-hidden", "true");
          const spots = [
            { left: "9%", top: "18%" },
            { left: "85%", top: "27%" },
            { left: "16%", top: "77%" },
            { left: "7%", top: "50%" },
          ].map((spot) => {
            const dot = document.createElement("span");
            dot.className = "dish-spice";
            dot.setAttribute("aria-hidden", "true");
            dot.style.left = spot.left;
            dot.style.top = spot.top;
            return dot;
          });
          frame.append(veil, shine, ...spots);
          injected.push(veil, shine, ...spots);

          const isRtl = document.documentElement.dir === "rtl";
          if (seal) gsap.set(seal, { scale: 0, rotate: -70, opacity: 0 });
          gsap.set(spots, { scale: 0, opacity: 0 });

          const tl = gsap.timeline({
            onComplete: () => {
              veil.remove();
              shine.remove();
              spots.forEach((dot) => dot.remove());
              release();
            },
          });
          tl.fromTo(
            veil,
            { xPercent: 0 },
            { xPercent: isRtl ? -103 : 103, duration: 1.05, ease: "power4.inOut" },
            0.35,
          );
          if (seal) {
            tl.to(seal, { scale: 1, rotate: 0, opacity: 1, duration: 0.85, ease: "back.out(2.2)" }, 0.9);
          }
          tl.to(spots, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(3)", stagger: 0.08 }, 1.02);
          tl.fromTo(
            shine,
            { xPercent: isRtl ? 150 : -150, opacity: 0 },
            { xPercent: isRtl ? -150 : 150, opacity: 0.85, duration: 0.85, ease: "power2.inOut" },
            1.08,
          ).to(shine, { opacity: 0, duration: 0.2 });
          timeline = tl;
        } catch {
          release();
        }
      })();
    });

    return () => {
      cancelled = true;
      stopIntro();
      timeline?.kill();
      injected.forEach((node) => node.remove());
      root.classList.remove("dish-armed");
    };
  }, [label]);

  return (
    <span data-dish-seal className="dish-seal" aria-hidden="true">
      <svg className="dish-seal-ring" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <path id="dish-seal-path" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
        </defs>
        <text>
          <textPath href="#dish-seal-path" startOffset="0">
            {`${label} • Bab-AlYemen • `}
          </textPath>
        </text>
      </svg>
      <span className="dish-seal-core">✦</span>
    </span>
  );
}
