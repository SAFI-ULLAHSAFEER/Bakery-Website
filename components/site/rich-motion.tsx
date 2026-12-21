"use client";

/**
 * RichMotion — comprehensive site-wide animation system
 *
 * Runs on every route change and wires up:
 *  A. Hero letter-by-letter stagger drop (char split)
 *  B. Word-scrub paragraph reveals (word by word on scroll)
 *  C. Card spring stagger (product cards, info cards)
 *  D. Number count-up on entry
 *  E. Clip-path curtain wipe on images
 *  F. Parallax layers (y drift on scroll)
 *  G. Magnetic hover on CTA buttons
 *  H. Cursor trail sparkles (fine pointer only)
 *  I. Scroll-velocity page tilt (subtle skew)
 *  J. Section line-draw (SVG paths stroke)
 *  K. Staggered list items slide up
 *  L. Scale-bounce on icons/badges on hover
 *  M. Rotating border gradient on featured cards
 *  N. Text shimmer sweep on headings
 *  O. Smooth counter scrub in stats
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onLenis } from "@/lib/lenis-store";

export function RichMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let dispose = () => {};

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/SplitText"),
      ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger, SplitText);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const motionCtrl = new AbortController();
      const sig = motionCtrl.signal;
      const tweens: gsap.core.Tween[] = [];
      const splits: { revert: () => void }[] = [];
      const isRtl = document.documentElement.dir === "rtl";

      const unsubLenis = onLenis((lenis) => {
        if (lenis) lenis.on("scroll", ScrollTrigger.update);
      });

      /* ─────────────────────────────────────────────────────────────────
         A. HERO HEADING — chars drop in with spring + rotation
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-hero]").forEach((el) => {
        if (isRtl) return;
        try {
          const split = SplitText.create(el, {
            type: "lines,chars",
            mask: "lines",
            linesClass: "rm-line",
            charsClass: "rm-char",
            autoSplit: true,
          }) as unknown as { chars: HTMLElement[]; lines: HTMLElement[]; revert: () => void };
          splits.push(split);
          gsap.set(split.chars, { yPercent: 110, rotate: () => gsap.utils.random(-18, 18), opacity: 0 });
          tweens.push(
            gsap.to(split.chars, {
              yPercent: 0,
              rotate: 0,
              opacity: 1,
              duration: 1.1,
              ease: "back.out(1.8)",
              stagger: { each: 0.03, from: "start" },
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
              onComplete() {
                split.lines.forEach((l) => (l.style.overflow = "visible"));
              },
            }),
          );
        } catch {}
      });

      /* ─────────────────────────────────────────────────────────────────
         B. PARAGRAPH WORD SCRUB — words light up as you scroll
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-scrub]").forEach((el) => {
        if (isRtl) {
          gsap.from(el, { opacity: 0, y: 24, duration: 0.9, scrollTrigger: { trigger: el, start: "top 85%", once: true } });
          return;
        }
        try {
          const split = SplitText.create(el, {
            type: "words",
            wordsClass: "rm-word",
          }) as unknown as { words: HTMLElement[]; revert: () => void };
          splits.push(split);
          gsap.set(split.words, { opacity: 0.15 });
          tweens.push(
            gsap.to(split.words, {
              opacity: 1,
              stagger: 0.06,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 80%",
                end: "bottom 55%",
                scrub: 0.6,
              },
            }),
          );
        } catch {}
      });

      /* ─────────────────────────────────────────────────────────────────
         C. CARD SPRING STAGGER
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-cards]").forEach((group) => {
        const cards = Array.from(group.children).filter(
          (c): c is HTMLElement => c instanceof HTMLElement,
        );
        if (!cards.length) return;
        gsap.set(cards, { y: 55, opacity: 0, scale: 0.9 });
        tweens.push(
          gsap.to(cards, {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: "back.out(1.5)",
            stagger: { each: 0.08, from: "start" },
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: group, start: "top 84%", once: true },
          }),
        );
      });

      /* ─────────────────────────────────────────────────────────────────
         D. COUNT-UP NUMBERS
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-count]").forEach((el) => {
        const end = parseInt(el.dataset.rmCount ?? "0", 10);
        const suffix = el.dataset.rmSuffix ?? "";
        const obj = { n: 0 };
        tweens.push(
          gsap.to(obj, {
            n: end,
            duration: 2,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
            onUpdate() {
              el.textContent = Math.round(obj.n).toLocaleString() + suffix;
            },
          }),
        );
      });

      /* ─────────────────────────────────────────────────────────────────
         E. CLIP-PATH CURTAIN IMAGE REVEAL
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-reveal]").forEach((el) => {
        const origin = isRtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
        gsap.set(el, { clipPath: origin });
        tweens.push(
          gsap.to(el, {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.3,
            ease: "expo.inOut",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          }),
        );
      });

      /* ─────────────────────────────────────────────────────────────────
         F. PARALLAX LAYERS
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-parallax]").forEach((el) => {
        const speed = parseFloat(el.dataset.rmParallax ?? "0.15");
        tweens.push(
          gsap.fromTo(
            el,
            { yPercent: -speed * 100 * 0.5, scale: 1.08 },
            {
              yPercent: speed * 100 * 0.5,
              scale: 1.08,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            },
          ),
        );
      });

      /* ─────────────────────────────────────────────────────────────────
         G. MAGNETIC HOVER on [data-rm-magnetic]
      ───────────────────────────────────────────────────────────────── */
      if (window.matchMedia("(pointer: fine)").matches) {
        document.querySelectorAll<HTMLElement>("[data-rm-magnetic]").forEach((el) => {
          const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
          const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
          el.addEventListener("pointermove", (e) => {
            const r = el.getBoundingClientRect();
            xTo((e.clientX - r.left - r.width / 2) * 0.22);
            yTo((e.clientY - r.top - r.height / 2) * 0.28);
          }, { signal: sig });
          el.addEventListener("pointerleave", () => {
            gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1,0.4)" });
          }, { signal: sig });
        });
      }

      /* ─────────────────────────────────────────────────────────────────
         H. CURSOR SPARKLE TRAIL (fine pointer only)
      ───────────────────────────────────────────────────────────────── */
      if (window.matchMedia("(pointer: fine)").matches) {
        const COLORS = ["#D8C0A0", "#F4ECE0", "#a98657", "#1A2948", "#ffffff"];
        let sparkFrame = 0;
        let lastSparkX = 0;
        let lastSparkY = 0;

        const spawnSpark = (x: number, y: number) => {
          const el = document.createElement("span");
          el.style.cssText = `
            position:fixed;top:0;left:0;pointer-events:none;z-index:9998;
            width:6px;height:6px;border-radius:50%;transform:translate(${x}px,${y}px);
            background:${COLORS[Math.floor(Math.random() * COLORS.length)]};
            will-change:transform,opacity;
          `;
          document.body.appendChild(el);
          gsap.to(el, {
            x: x + (Math.random() - 0.5) * 60,
            y: y + (Math.random() - 0.5) * 60 - 30,
            opacity: 0,
            scale: Math.random() * 0.8 + 0.2,
            duration: 0.7 + Math.random() * 0.4,
            ease: "power2.out",
            onComplete: () => el.remove(),
          });
        };

        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const dx = e.clientX - lastSparkX;
          const dy = e.clientY - lastSparkY;
          if (Math.hypot(dx, dy) < 18) return;
          lastSparkX = e.clientX;
          lastSparkY = e.clientY;
          if (sparkFrame) return;
          sparkFrame = window.requestAnimationFrame(() => {
            sparkFrame = 0;
            spawnSpark(lastSparkX, lastSparkY);
          });
        };

        window.addEventListener("pointermove", onMove, { passive: true, signal: sig });
      }

      /* ─────────────────────────────────────────────────────────────────
         I. SCROLL-VELOCITY PAGE TILT (subtle)
      ───────────────────────────────────────────────────────────────── */
      {
        let currentSkew = 0;
        const sections = document.querySelectorAll<HTMLElement>("section");
        ScrollTrigger.create({
          onUpdate(self) {
            const target = gsap.utils.clamp(-2.5, 2.5, self.getVelocity() * 0.003);
            currentSkew += (target - currentSkew) * 0.08;
            sections.forEach((s) => { s.style.transform = `skewY(${currentSkew.toFixed(3)}deg)`; });
          },
        });
      }

      /* ─────────────────────────────────────────────────────────────────
         J. SVG PATH DRAW on [data-rm-draw]
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<SVGGeometryElement>("[data-rm-draw]").forEach((path) => {
        try {
          const len = path.getTotalLength();
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
          tweens.push(
            gsap.to(path, {
              strokeDashoffset: 0,
              duration: 1.8,
              ease: "power2.inOut",
              scrollTrigger: { trigger: path, start: "top 80%", once: true },
            }),
          );
        } catch {}
      });

      /* ─────────────────────────────────────────────────────────────────
         K. LIST ITEMS SLIDE UP [data-rm-list] > children
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-list]").forEach((list) => {
        const items = Array.from(list.children).filter((c): c is HTMLElement => c instanceof HTMLElement);
        gsap.set(items, { x: isRtl ? 40 : -40, opacity: 0 });
        tweens.push(
          gsap.to(items, {
            x: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            stagger: 0.07,
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: list, start: "top 86%", once: true },
          }),
        );
      });

      /* ─────────────────────────────────────────────────────────────────
         L. ICON SCALE-BOUNCE on hover [data-rm-bounce]
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-bounce]").forEach((el) => {
        el.addEventListener("pointerenter", () => {
          if (gsap.isTweening(el)) return;
          gsap.fromTo(el, { scale: 1 }, { scale: 1.22, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" });
        }, { signal: sig });
      });

      /* ─────────────────────────────────────────────────────────────────
         M. ROTATING GRADIENT BORDER on [data-rm-glow]
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-glow]").forEach((el) => {
        tweens.push(
          gsap.to(el, {
            "--rm-angle": "360deg",
            duration: 4,
            ease: "none",
            repeat: -1,
          }),
        );
      });

      /* ─────────────────────────────────────────────────────────────────
         N. HEADING SHIMMER SWEEP on [data-rm-shimmer]
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-shimmer]").forEach((el) => {
        const shimmer = document.createElement("span");
        shimmer.className = "rm-shimmer-overlay";
        shimmer.setAttribute("aria-hidden", "true");
        el.style.position = "relative";
        el.style.overflow = "hidden";
        el.appendChild(shimmer);
        tweens.push(
          gsap.fromTo(
            shimmer,
            { xPercent: -130, opacity: 0 },
            {
              xPercent: 130,
              opacity: 0.75,
              duration: 1.1,
              ease: "power2.inOut",
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
              onComplete: () => shimmer.remove(),
            },
          ),
        );
      });

      /* ─────────────────────────────────────────────────────────────────
         O. FADE-SCALE STAT BOXES [data-rm-stat]
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-rm-stat]").forEach((el, i) => {
        gsap.set(el, { y: 30, opacity: 0, scale: 0.92 });
        tweens.push(
          gsap.to(el, {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.85,
            ease: "back.out(1.6)",
            delay: i * 0.1,
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          }),
        );
      });

      /* ─────────────────────────────────────────────────────────────────
         REFRESH
      ───────────────────────────────────────────────────────────────── */
      const refresh = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
      document.fonts?.ready.then(refresh).catch(() => {});
      window.addEventListener("load", refresh, { signal: sig });
      const settle = window.setTimeout(refresh, 480);

      dispose = () => {
        window.clearTimeout(settle);
        motionCtrl.abort();
        tweens.forEach((t) => t.kill());
        splits.forEach((s) => { try { s.revert(); } catch {} });
        ScrollTrigger.getAll().forEach((st) => {
          if ((st.vars as { _rm?: boolean })._rm) st.kill();
        });
        unsubLenis();
      };
    })();

    return () => { cancelled = true; dispose(); };
  }, [pathname]);

  return null;
}
