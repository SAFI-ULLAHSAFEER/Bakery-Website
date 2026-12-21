"use client";

/**
 * SectionBgAnimator — adds live animated background effects to every major section
 *
 * Uses GSAP to animate:
 *  - Pulsing radial gradients via CSS custom properties
 *  - Animated grain noise overlay per section
 *  - Section-enter colour flash / bloom
 *  - Floating abstract shape SVG layers behind section content
 *  - Continuous subtle rotation of star/diamond accent marks
 *
 * Completely CSS-variable driven so it respects prefers-reduced-motion.
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function SectionBgAnimator() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let dispose = () => {};

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const ctrl = new AbortController();
      const tweens: ReturnType<typeof gsap.to>[] = [];

      // ── 1. Animate floating orb pseudo-elements in hero via CSS vars ──
      const hero = document.querySelector<HTMLElement>("[data-laam-hero]");
      if (hero) {
        // Create animated gradient blob overlay
        const blob = document.createElement("div");
        blob.setAttribute("aria-hidden", "true");
        blob.className = "hero-blob-anim";
        hero.appendChild(blob);

        tweens.push(
          gsap.to(blob, {
            "--blob-x": "62%",
            "--blob-y": "55%",
            duration: 7,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          }),
        );
        tweens.push(
          gsap.to(blob, {
            "--blob-scale": "1.25",
            duration: 4.5,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          }),
        );
        tweens.push(
          gsap.to(blob, {
            "--blob-opacity": "0.22",
            duration: 3,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          }),
        );
      }

      // ── 2. Animated noise grain on every section ──
      document.querySelectorAll<HTMLElement>("section").forEach((section) => {
        const grain = document.createElement("div");
        grain.setAttribute("aria-hidden", "true");
        grain.className = "section-grain-anim";
        section.style.position = section.style.position || "relative";
        section.appendChild(grain);

        tweens.push(
          gsap.to(grain, {
            backgroundPosition: "100% 100%",
            duration: 12,
            ease: "none",
            repeat: -1,
            yoyo: true,
          }),
        );
      });

      // ── 3. Section bloom on scroll entry ──
      document.querySelectorAll<HTMLElement>("section").forEach((section) => {
        const bloom = document.createElement("div");
        bloom.setAttribute("aria-hidden", "true");
        bloom.className = "section-bloom-anim";
        section.appendChild(bloom);

        ScrollTrigger.create({
          trigger: section,
          start: "top 65%",
          once: true,
          onEnter: () => {
            gsap.fromTo(
              bloom,
              { opacity: 0.18, scale: 0.6 },
              { opacity: 0, scale: 1.6, duration: 1.4, ease: "power2.out" },
            );
          },
        });
      });

      // ── 4. Stamp card shimmer pulse ──
      const stampCard = document.querySelector<HTMLElement>(".stamp-card-outer");
      if (stampCard) {
        tweens.push(
          gsap.to(stampCard, {
            boxShadow: "0 44px 100px -32px rgba(159,124,78,0.38), inset 0 0 0 1px rgba(255,255,255,0.9)",
            duration: 2.8,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          }),
        );
      }

      // ── 5. Ribbon acceleration on page load ──
      const ribbonTracks = document.querySelectorAll<HTMLElement>(".laam-ribbon-track");
      ribbonTracks.forEach((track) => {
        gsap.from(track, {
          skewX: 8,
          duration: 1.2,
          ease: "power3.out",
          delay: 0.3,
        });
      });

      // ── 5b. Build section step list stagger-in ──
      const buildSection = document.querySelector<HTMLElement>("[data-laam-build]");
      if (buildSection) {
        ScrollTrigger.create({
          trigger: buildSection,
          start: "top 85%",
          once: true,
          onEnter: () => buildSection.classList.add("steps-ready"),
        });
      }

      // ── 6. Animate the "YALLA!" big text with a subtle horizontal drift ──
      const yalla = document.querySelector<HTMLElement>("[data-laam-end-big]");
      if (yalla) {
        tweens.push(
          gsap.fromTo(
            yalla,
            { x: -18 },
            {
              x: 18,
              ease: "none",
              scrollTrigger: {
                trigger: yalla,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.2,
              },
            },
          ),
        );
      }

      // ── 7. Spin the circular badge continuously ──
      document.querySelectorAll<HTMLElement>(".spin-badge").forEach((badge) => {
        // Already animating via CSS; add scroll speed boost
        ScrollTrigger.create({
          onUpdate(self) {
            const vel = Math.abs(self.getVelocity());
            const dur = Math.max(4, 22 - vel * 0.012);
            badge.style.animationDuration = `${dur}s`;
          },
        });
      });

      // ── 8. Orbiting dish image cards (continuous gentle rotation) ──
      document.querySelectorAll<HTMLElement>("[data-laam-orbit]").forEach((orb, i) => {
        const delay = i * 0.65;
        tweens.push(
          gsap.to(orb, {
            rotation: i % 2 === 0 ? 8 : -8,
            duration: 3.8 + i * 0.4,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay,
          }),
        );
        tweens.push(
          gsap.to(orb, {
            y: i % 2 === 0 ? -14 : 14,
            duration: 2.6 + i * 0.3,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: delay + 0.3,
          }),
        );
      });

      // ── 9. Animated footer glow pulse ──
      const footer = document.querySelector<HTMLElement>("footer");
      if (footer) {
        const glow = footer.querySelector<HTMLElement>("[aria-hidden]");
        if (glow) {
          tweens.push(
            gsap.to(glow, {
              opacity: 1,
              duration: 3,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }),
          );
        }
      }

      // ── 10. Build stage "breathing" glow ──
      const buildStage = document.querySelector<HTMLElement>("[data-laam-build-stage]");
      if (buildStage) {
        const parent = buildStage.closest<HTMLElement>(".rounded-\\[2\\.25rem\\]");
        if (parent) {
          tweens.push(
            gsap.to(parent, {
              boxShadow: "0 44px 100px -24px rgba(216,192,160,0.28)",
              duration: 2.4,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }),
          );
        }
      }

      ScrollTrigger.refresh();

      dispose = () => {
        ctrl.abort();
        tweens.forEach((t) => t.kill());
        // Remove injected DOM elements
        document.querySelectorAll(".hero-blob-anim, .section-grain-anim, .section-bloom-anim").forEach((el) => el.remove());
        ScrollTrigger.getAll().forEach((st) => st.kill());
      };
    })();

    return () => {
      cancelled = true;
      dispose();
    };
  }, [pathname]);

  return null;
}
