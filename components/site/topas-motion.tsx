"use client";

/**
 * TopasMotion — bar-topas.ch signature animation layer
 *
 * Implements every distinctive motion effect from bar-topas.ch:
 *   1. Scroll-velocity section skew (whole sections tilt while scrolling fast)
 *   2. Background colour morph between sections as they enter viewport
 *   3. Kinetic oversized text — scrub-driven horizontal drift of giant BG words
 *   4. Stagger-pop ingredient / step cards (spring from bottom)
 *   5. Horizontal marquee velocity boost (skew + speed)
 *   6. Image reveal with clip-path iris-open on scroll
 *   7. Count-up numbers animated on scroll entry
 *   8. Floating section label that slides up on scroll entry
 *   9. Noise/grain texture overlay pulsing subtly
 *  10. Smooth scroll-linked header opacity/blur transition
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onLenis } from "@/lib/lenis-store";

export function TopasMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let dispose = () => {};

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const root = document.documentElement;
      const motionCtrl = new AbortController();
      const sig = motionCtrl.signal;
      const tweens: ReturnType<typeof gsap.to>[] = [];

      /* ── lenis integration ────────────────────────────────────────────── */
      const unsubLenis = onLenis((lenis) => {
        if (lenis) lenis.on("scroll", ScrollTrigger.update);
      });

      /* ── 1. SCROLL-VELOCITY SECTION SKEW ─────────────────────────────── */
      /* Sections with [data-topas-skew] tilt on the Y axis while scrolling */
      const skewSections = document.querySelectorAll<HTMLElement>("[data-topas-skew]");
      if (skewSections.length) {
        let currentSkew = 0;
        const maxSkew = 3.5; // degrees
        const skewTrigger = ScrollTrigger.create({
          onUpdate(self) {
            const vel = self.getVelocity();
            const target = gsap.utils.clamp(-maxSkew, maxSkew, vel * 0.004);
            currentSkew += (target - currentSkew) * 0.1;
            skewSections.forEach((el) => {
              el.style.transform = `skewY(${currentSkew.toFixed(3)}deg)`;
            });
          },
        });
        tweens.push(gsap.to({}, { duration: 0 })); // placeholder to track
        // Store for cleanup
        (window as unknown as Record<string, unknown>).__topas_skew_trigger = skewTrigger;
      }

      /* ── 2. BACKGROUND COLOUR MORPH between sections ─────────────────── */
      /* Sections carry data-topas-bg="#hex" — body bg smoothly interpolates */
      const bgSections = document.querySelectorAll<HTMLElement>("[data-topas-bg]");
      bgSections.forEach((section) => {
        const color = section.dataset.topasBg ?? "#1A2948";
        ScrollTrigger.create({
          trigger: section,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => gsap.to("body", { backgroundColor: color, duration: 0.9, ease: "power2.inOut", overwrite: "auto" }),
          onEnterBack: () => gsap.to("body", { backgroundColor: color, duration: 0.9, ease: "power2.inOut", overwrite: "auto" }),
        });
      });

      /* ── 3. KINETIC BIG BACKGROUND TEXT ──────────────────────────────── */
      /* Elements with [data-topas-kinetic="direction"] drift horizontally   */
      document.querySelectorAll<HTMLElement>("[data-topas-kinetic]").forEach((el) => {
        const dir = el.dataset.topasKinetic === "right" ? 1 : -1;
        const amount = parseFloat(el.dataset.topasAmount ?? "18");
        tweens.push(
          gsap.fromTo(
            el,
            { xPercent: dir * -amount },
            {
              xPercent: dir * amount,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("section") ?? el,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.2,
              },
            },
          ),
        );
      });

      /* ── 4. STAGGER-POP CARDS ─────────────────────────────────────────── */
      /* [data-topas-cards] parent → children pop in with spring stagger     */
      document.querySelectorAll<HTMLElement>("[data-topas-cards]").forEach((group) => {
        const cards = Array.from(group.children).filter(
          (c): c is HTMLElement => c instanceof HTMLElement,
        );
        tweens.push(
          gsap.fromTo(
            cards,
            { y: 60, opacity: 0, scale: 0.88, rotation: () => gsap.utils.random(-3, 3) },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              rotation: 0,
              duration: 0.95,
              ease: "back.out(1.6)",
              stagger: { each: 0.09, from: "start" },
              clearProps: "transform,rotation",
              scrollTrigger: { trigger: group, start: "top 82%", once: true },
            },
          ),
        );
      });

      /* ── 5. MARQUEE VELOCITY BOOST + SKEW ────────────────────────────── */
      /* Already handled in editorial-motion — we add skew on top           */
      const marqueeRows = document.querySelectorAll<HTMLElement>(".laam-ribbon, .laam-names-track");
      if (marqueeRows.length) {
        const skewFns = Array.from(marqueeRows).map((r) =>
          gsap.quickTo(r, "skewX", { duration: 0.6, ease: "power2.out" }),
        );
        ScrollTrigger.create({
          onUpdate(self) {
            const skew = gsap.utils.clamp(-4, 4, self.getVelocity() * 0.003);
            skewFns.forEach((fn) => fn(skew));
          },
        });
      }

      /* ── 6. IRIS CLIP-PATH IMAGE REVEAL ──────────────────────────────── */
      /* [data-topas-iris] images open from circle → full rect on scroll    */
      document.querySelectorAll<HTMLElement>("[data-topas-iris]").forEach((el) => {
        tweens.push(
          gsap.fromTo(
            el,
            { clipPath: "circle(0% at 50% 50%)" },
            {
              clipPath: "circle(75% at 50% 50%)",
              duration: 1.4,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            },
          ),
        );
      });

      /* ── 7. COUNT-UP NUMBERS ──────────────────────────────────────────── */
      /* [data-topas-count="420"] — counts from 0 to value on scroll entry  */
      document.querySelectorAll<HTMLElement>("[data-topas-count]").forEach((el) => {
        const target = parseInt(el.dataset.topasCount ?? "0", 10);
        const suffix = el.dataset.topasSuffix ?? "";
        const obj = { val: 0 };
        tweens.push(
          gsap.to(obj, {
            val: target,
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
            onUpdate() {
              el.textContent = Math.round(obj.val).toLocaleString() + suffix;
            },
          }),
        );
      });

      /* ── 8. FLOATING SECTION LABELS ──────────────────────────────────── */
      /* [data-topas-label] slides up + fades in on entry                   */
      document.querySelectorAll<HTMLElement>("[data-topas-label]").forEach((el) => {
        tweens.push(
          gsap.fromTo(
            el,
            { y: 28, opacity: 0, letterSpacing: "0.45em" },
            {
              y: 0,
              opacity: 1,
              letterSpacing: "0.22em",
              duration: 1.1,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            },
          ),
        );
      });

      /* ── 9. GRAIN / NOISE OVERLAY pulse ──────────────────────────────── */
      /* .topas-grain elements subtly animate their background position     */
      document.querySelectorAll<HTMLElement>(".topas-grain").forEach((el) => {
        tweens.push(
          gsap.to(el, {
            backgroundPosition: "100% 100%",
            duration: 8,
            ease: "none",
            repeat: -1,
            yoyo: true,
          }),
        );
      });

      /* ── 10. HEADER BLUR TRANSITION on scroll ────────────────────────── */
      const header = document.querySelector<HTMLElement>("header");
      if (header) {
        ScrollTrigger.create({
          start: "top -60px",
          onEnter: () => header.classList.add("header-scrolled"),
          onLeaveBack: () => header.classList.remove("header-scrolled"),
        });
      }

      /* ── 11. SECTION ENTRANCE — full section slides up ───────────────── */
      /* [data-topas-section] rises 40px and fades on scroll                */
      document.querySelectorAll<HTMLElement>("[data-topas-section]").forEach((el) => {
        tweens.push(
          gsap.fromTo(
            el,
            { y: 40, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 1.0,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            },
          ),
        );
      });

      /* ── 12. HORIZONTAL TEXT SLIDE (bar-topas hero subtitle) ─────────── */
      /* [data-topas-slide="left|right"] slides in from side on scroll      */
      document.querySelectorAll<HTMLElement>("[data-topas-slide]").forEach((el) => {
        const dir = el.dataset.topasSlide === "right" ? 80 : -80;
        tweens.push(
          gsap.fromTo(
            el,
            { x: dir, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 1.1,
              ease: "expo.out",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: el, start: "top 86%", once: true },
            },
          ),
        );
      });

      /* ── 13. ROTATING BADGE on scroll ────────────────────────────────── */
      /* [data-topas-spin] rotates continuously, speed linked to scroll vel */
      document.querySelectorAll<HTMLElement>("[data-topas-spin]").forEach((el) => {
        tweens.push(
          gsap.to(el, {
            rotation: 360,
            duration: 20,
            ease: "none",
            repeat: -1,
          }),
        );
      });

      /* ── 14. SCALE REVEAL ─────────────────────────────────────────────── */
      /* [data-topas-scale] scales from 0.9 to 1 on entry                   */
      document.querySelectorAll<HTMLElement>("[data-topas-scale]").forEach((el) => {
        tweens.push(
          gsap.fromTo(
            el,
            { scale: 0.88, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 1.0,
              ease: "back.out(1.4)",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            },
          ),
        );
      });

      /* ── 15. HOVER TILT on interactive cards ─────────────────────────── */
      /* [data-topas-tilt] responds to mouse with 3D tilt                   */
      if (window.matchMedia("(pointer: fine)").matches) {
        document.querySelectorAll<HTMLElement>("[data-topas-tilt]").forEach((el) => {
          const xTo = gsap.quickTo(el, "--topas-rx", { duration: 0.4, ease: "power3" });
          const yTo = gsap.quickTo(el, "--topas-ry", { duration: 0.4, ease: "power3" });

          el.addEventListener(
            "pointermove",
            (e) => {
              const rect = el.getBoundingClientRect();
              const px = (e.clientX - rect.left) / rect.width - 0.5;
              const py = (e.clientY - rect.top) / rect.height - 0.5;
              xTo(py * -12);
              yTo(px * 10);
            },
            { signal: sig },
          );
          el.addEventListener(
            "pointerleave",
            () => {
              gsap.to(el, { "--topas-rx": 0, "--topas-ry": 0, duration: 0.8, ease: "elastic.out(1,0.4)" });
            },
            { signal: sig },
          );
        });
      }

      /* ── REFRESH ──────────────────────────────────────────────────────── */
      const refresh = () => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      };
      document.fonts?.ready.then(refresh).catch(() => {});
      window.addEventListener("load", refresh, { signal: sig });
      const settle = window.setTimeout(refresh, 500);

      dispose = () => {
        window.clearTimeout(settle);
        motionCtrl.abort();
        tweens.forEach((t) => t.kill());
        ScrollTrigger.getAll().forEach((st) => {
          if (st.vars.id?.toString().startsWith("topas")) st.kill();
        });
        // kill skew trigger
        const st = (window as unknown as Record<string, unknown>).__topas_skew_trigger as { kill?: () => void } | undefined;
        st?.kill?.();
        delete (window as unknown as Record<string, unknown>).__topas_skew_trigger;
        unsubLenis();
      };
    })();

    return () => {
      cancelled = true;
      dispose();
    };
  }, [pathname]);

  return null;
}
