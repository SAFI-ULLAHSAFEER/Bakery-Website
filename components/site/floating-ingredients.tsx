"use client";

/**
 * FloatingIngredients — bar-topas.ch style floating food items
 *
 * Renders SVG/emoji ingredient tokens scattered around the hero at random
 * positions. On mount, GSAP animates each one with:
 *   – continuous idle float (sine wave y drift, slow rotation)
 *   – parallax drift on scroll (nearer items move faster)
 *   – physics-based scatter burst on hero click/tap
 *   – mouse-repel on pointer proximity
 */

import { useEffect, useRef } from "react";

/* Each ingredient token: emoji + size + initial position in vw/vh units */
const INGREDIENTS = [
  { id: "bread",    emoji: "🫓", size: 56, x: 8,  y: 22, depth: 0.9, rot: -12 },
  { id: "wrap",     emoji: "🌯", size: 64, x: 86, y: 18, depth: 0.7, rot:  10 },
  { id: "falafel",  emoji: "🧆", size: 48, x: 72, y: 68, depth: 1.1, rot: -8  },
  { id: "garlic",   emoji: "🧄", size: 42, x: 18, y: 72, depth: 0.6, rot:  14 },
  { id: "pepper",   emoji: "🌶️", size: 46, x: 55, y: 80, depth: 1.2, rot:  -6 },
  { id: "lemon",    emoji: "🍋", size: 52, x: 88, y: 54, depth: 0.8, rot:  18 },
  { id: "herb",     emoji: "🌿", size: 44, x: 6,  y: 50, depth: 1.0, rot:  -4 },
  { id: "tomato",   emoji: "🍅", size: 50, x: 40, y: 10, depth: 0.5, rot:  22 },
  { id: "onion",    emoji: "🧅", size: 40, x: 92, y: 82, depth: 1.3, rot: -16 },
  { id: "sesame",   emoji: "✨",  size: 30, x: 30, y: 88, depth: 0.4, rot:   8 },
  { id: "olive",    emoji: "🫒", size: 44, x: 62, y: 28, depth: 0.85, rot: -20 },
  { id: "fire",     emoji: "🔥", size: 36, x: 78, y: 10, depth: 0.65, rot:  5  },
];

export function FloatingIngredients() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let dispose = () => {};

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);

      const tokens = Array.from(container.querySelectorAll<HTMLElement>("[data-ingredient]"));
      const ctrl = new AbortController();
      const sig = ctrl.signal;
      const idleTweens: ReturnType<typeof gsap.to>[] = [];

      /* ── idle float animation — each token bobs independently ── */
      tokens.forEach((token, i) => {
        const duration = 3.5 + (i % 5) * 0.9;
        const yAmt = 10 + (i % 4) * 4;
        const rotAmt = 4 + (i % 3) * 3;
        const delay = i * 0.38;
        idleTweens.push(
          gsap.to(token, {
            y: `+=${yAmt}`,
            rotation: `+=${rotAmt}`,
            duration,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay,
          }),
        );
      });

      /* ── entrance stagger — ingredients fly in from random directions ── */
      gsap.set(tokens, { autoAlpha: 0, scale: 0, rotation: (i) => gsap.utils.random(-45, 45) });
      gsap.to(tokens, {
        autoAlpha: 1,
        scale: 1,
        rotation: (i) => Number(tokens[i].dataset.rot ?? 0),
        duration: 0.75,
        ease: "back.out(1.8)",
        stagger: { each: 0.07, from: "random" },
        delay: 0.5,
      });

      /* ── scroll parallax — deeper items drift more ── */
      tokens.forEach((token) => {
        const depth = parseFloat(token.dataset.depth ?? "1");
        const yMove = depth * 55;
        gsap.to(token, {
          y: `-=${yMove}`,
          ease: "none",
          scrollTrigger: {
            trigger: container.closest("section") ?? document.body,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      /* ── scatter burst on hero click / tap ── */
      const hero = document.querySelector<HTMLElement>("[data-laam-hero]");
      if (hero) {
        hero.addEventListener(
          "click",
          () => {
            idleTweens.forEach((t) => t.pause());
            gsap.to(tokens, {
              x: () => gsap.utils.random(-140, 140),
              y: () => gsap.utils.random(-120, 60),
              rotation: () => gsap.utils.random(-90, 90),
              scale: () => gsap.utils.random(0.5, 1.4),
              duration: 0.7,
              ease: "power3.out",
              stagger: { each: 0.025, from: "random" },
              onComplete() {
                gsap.to(tokens, {
                  x: 0,
                  y: 0,
                  rotation: (i) => Number(tokens[i].dataset.rot ?? 0),
                  scale: 1,
                  duration: 1.2,
                  ease: "elastic.out(1, 0.5)",
                  stagger: { each: 0.04, from: "random" },
                  onComplete() {
                    idleTweens.forEach((t) => t.resume());
                  },
                });
              },
            });
          },
          { signal: sig },
        );
      }

      /* ── mouse-repel on fine pointer ── */
      if (window.matchMedia("(pointer: fine)").matches) {
        const REPEL_RADIUS = 120;
        const onMove = (e: PointerEvent) => {
          tokens.forEach((token) => {
            const rect = token.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dx = e.clientX - cx;
            const dy = e.clientY - cy;
            const dist = Math.hypot(dx, dy);
            if (dist < REPEL_RADIUS) {
              const force = (1 - dist / REPEL_RADIUS) * 36;
              const angle = Math.atan2(dy, dx);
              gsap.to(token, {
                x: `-=${Math.cos(angle) * force}`,
                y: `-=${Math.sin(angle) * force}`,
                duration: 0.4,
                ease: "power2.out",
                overwrite: "auto",
              });
            }
          });
        };

        window.addEventListener("pointermove", onMove, { passive: true, signal: sig });
      }

      dispose = () => {
        ctrl.abort();
        idleTweens.forEach((t) => t.kill());
        ScrollTrigger.getAll().forEach((st) => st.kill());
      };
    })();

    return () => {
      cancelled = true;
      dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {INGREDIENTS.map((item) => (
        <span
          key={item.id}
          data-ingredient={item.id}
          data-depth={item.depth}
          data-rot={item.rot}
          style={{
            position: "absolute",
            left: `${item.x}%`,
            top: `${item.y}%`,
            fontSize: `${item.size}px`,
            lineHeight: 1,
            filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.45))",
            willChange: "transform",
            userSelect: "none",
            transform: `rotate(${item.rot}deg)`,
          }}
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}
