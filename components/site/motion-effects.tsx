"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function MotionEffects() {
  const pathname = usePathname();
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js-motion");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0;
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${ratio})`;

        if (reduce) return;
        for (const el of document.querySelectorAll<HTMLElement>("[data-parallax]")) {
          const speed = Number(el.dataset.parallax) || 0.1;
          const shift = Math.max(-60, Math.min(60, -window.scrollY * speed));
          el.style.setProperty("--parallax-y", `${shift.toFixed(1)}px`);
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const reveals = Array.from(document.querySelectorAll<HTMLElement>(".reveal, [data-card-reveal]"));
    let observer: IntersectionObserver | undefined;
    if (!reduce && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("reveal-in", "card-in");
              observer?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
      );
      reveals.forEach((el) => observer?.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("reveal-in", "card-in"));
    }

    const cleanups: (() => void)[] = [];
    if (!reduce) {
      for (const el of document.querySelectorAll<HTMLElement>("[data-tilt]")) {
        const onMove = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const rect = el.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;
          el.style.setProperty("--tilt-x", `${(-py * 5).toFixed(2)}deg`);
          el.style.setProperty("--tilt-y", `${(px * 7).toFixed(2)}deg`);
          el.style.setProperty("--glow-x", `${((px + 0.5) * 100).toFixed(1)}%`);
          el.style.setProperty("--glow-y", `${((py + 0.5) * 100).toFixed(1)}%`);
        };
        const onLeave = () => {
          el.style.setProperty("--tilt-x", "0deg");
          el.style.setProperty("--tilt-y", "0deg");
        };
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        });
      }
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [pathname]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px]">
      <div
        ref={progressRef}
        className="h-full origin-left scale-x-0 bg-[linear-gradient(90deg,#f4ece0,#d8c0a0,#a98657)] shadow-[0_0_14px_rgba(216,192,160,0.75)]"
      />
    </div>
  );
}
