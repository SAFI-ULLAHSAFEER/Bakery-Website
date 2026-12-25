"use client";

/**
 * FloatingIngredients — animated floating food items
 *
 * Renders SVG/emoji ingredient tokens scattered around the hero at random
 * positions. On mount, GSAP animates each one with:
 *   – continuous idle float (sine wave y drift, slow rotation)
 *   – parallax drift on scroll (nearer items move faster)
 *   – physics-based scatter burst on hero click/tap
 *   – mouse-repel on pointer proximity
 */

import Image from "next/image";
import { useEffect, useRef } from "react";

type IngredientToken = {
  id: string;
  src: string;
  label: string;
  size: number;
  x: number;
  y: number;
  depth: number;
  rot: number;
};

/* Real product photo tokens positioned around the hero */
const INGREDIENTS: IngredientToken[] = [
  { id: "bread",   src: "/brand/products/khubz-yemeni.webp",    label: "Khubz",              size: 82, x: 7,  y: 20, depth: 0.9,  rot: -10 },
  { id: "wrap",    src: "/brand/products/chicken-shawarma.webp", label: "Chicken shawarma",  size: 94, x: 86, y: 16, depth: 0.7,  rot: 9   },
  { id: "falafel", src: "/brand/products/falafel-wrap.webp",     label: "Falafel wrap",      size: 78, x: 74, y: 66, depth: 1.1,  rot: -7  },
  { id: "mixed",   src: "/brand/products/mixed-shawarma.webp",   label: "Mixed shawarma",    size: 84, x: 8,  y: 68, depth: 0.75, rot: 11  },
  { id: "platter", src: "/brand/products/shawarma-platter.webp", label: "Shawarma platter",  size: 74, x: 91, y: 48, depth: 1.0,  rot: 14  },
  { id: "meze",    src: "/brand/products/falafel-platter.webp",  label: "Falafel platter",   size: 68, x: 20, y: 84, depth: 0.6,  rot: -12 },
  { id: "wrap2",   src: "/brand/products/chicken-shawarma.webp", label: "Chicken shawarma",  size: 58, x: 40, y: 10, depth: 0.5,  rot: 16  },
  { id: "bread2",  src: "/brand/products/khubz-yemeni.webp",     label: "Khubz",             size: 52, x: 62, y: 26, depth: 0.85, rot: -16 },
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
      gsap.set(tokens, { autoAlpha: 0, scale: 0, rotation: () => gsap.utils.random(-45, 45) });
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
          className="floating-food"
          style={{
            position: "absolute",
            left: `${item.x}%`,
            top: `${item.y}%`,
            width: `${item.size}px`,
            height: `${item.size}px`,
            willChange: "transform",
            transform: `rotate(${item.rot}deg)`,
          }}
        >
          <Image
            src={item.src}
            alt={item.label}
            fill
            sizes="96px"
            draggable={false}
            className="object-cover"
          />
        </span>
      ))}
    </div>
  );
}
