"use client";

/**
 * LiveKitchenMotion — real restaurant "food being prepared" animation system
 *
 * Gives every page a live, tactile kitchen feel:
 *
 *  1. STEAM WISPS         — rise from product cards + hero on hover / scroll-in
 *  2. SIZZLE BURST        — orange sparks scatter when Add-to-Cart is clicked
 *  3. ORDER TICKET STAMP  — a "PLACED!" stamp slams down on order confirm
 *  4. FOOD FLY-TO-CART    — product image flies to cart icon with trail
 *  5. PLATE DROP          — menu cards slam down like a plate being served
 *  6. SAUCE DRIZZLE       — SVG drizzle line draws over hero section on load
 *  7. RECEIPT ROLL        — price tags unroll like a thermal receipt
 *  8. SCROLL HEAT SHIMMER — sections get a brief heat-shimmer on entry
 *  9. INGREDIENT COUNT-UP — nutrition/stat numbers roll up like a ticker
 * 10. AMBIENT KITCHEN HUM — cursor leaves tiny sizzle dots while moving
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onLenis } from "@/lib/lenis-store";

export function LiveKitchenMotion() {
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
      const sig = ctrl.signal;
      const tweens: ReturnType<typeof gsap.to>[] = [];

      const unsubLenis = onLenis((lenis) => {
        if (lenis) lenis.on("scroll", ScrollTrigger.update);
      });

      /* ─────────────────────────────────────────────────────────────────
         1. STEAM WISPS — rise from product card images on scroll-in
      ───────────────────────────────────────────────────────────────── */
      const spawnSteam = (target: HTMLElement) => {
        // Don't spawn twice
        if (target.querySelector(".lkm-steam")) return;
        const COUNT = 3;
        for (let i = 0; i < COUNT; i++) {
          const steam = document.createElement("span");
          steam.className = "lkm-steam";
          steam.setAttribute("aria-hidden", "true");
          steam.style.cssText = `
            position:absolute;bottom:30%;left:${30 + i * 20}%;
            width:28px;height:60px;border-radius:50%;
            background:radial-gradient(ellipse at 50% 70%, rgba(255,248,230,0.55), transparent 65%);
            filter:blur(8px);pointer-events:none;z-index:8;opacity:0;
            will-change:transform,opacity;
          `;
          target.style.position = "relative";
          target.style.overflow = "hidden";
          target.appendChild(steam);

          tweens.push(
            gsap.to(steam, {
              y: -(55 + i * 18),
              x: (i - 1) * 12,
              opacity: 0,
              scale: 1.4,
              duration: 1.6 + i * 0.4,
              ease: "power1.out",
              delay: i * 0.22,
              repeat: -1,
              repeatDelay: 2 + i * 0.5,
              onRepeat() { gsap.set(steam, { y: 0, opacity: 0.6, scale: 0.8 }); },
              onStart() { gsap.set(steam, { y: 0, opacity: 0.6, scale: 0.8 }); },
            }),
          );
        }
      };

      // Product card images
      document.querySelectorAll<HTMLElement>(".product-card .relative.aspect-\\[4\\/3\\]").forEach((frame) => {
        ScrollTrigger.create({
          trigger: frame,
          start: "top 85%",
          once: true,
          onEnter: () => spawnSteam(frame),
        });
      });

      // Hero center medallion
      const heroCenter = document.querySelector<HTMLElement>("[data-laam-hero-center]");
      if (heroCenter) spawnSteam(heroCenter);

      /* ─────────────────────────────────────────────────────────────────
         2. SIZZLE BURST — sparks when Add-to-Cart is clicked
      ───────────────────────────────────────────────────────────────── */
      const SIZZLE_COLORS = ["#f59d2a", "#e3a33c", "#ef6c20", "#fff3cd", "#c0392b", "#f4ece0"];

      const onCartClick = (e: PointerEvent) => {
        const btn = (e.target as Element).closest<HTMLElement>("button[class*='group']");
        if (!btn) return;
        // Only trigger on add-to-cart buttons (they contain Plus icon)
        if (!btn.querySelector("svg")) return;

        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        for (let i = 0; i < 16; i++) {
          const spark = document.createElement("span");
          spark.setAttribute("aria-hidden", "true");
          const color = SIZZLE_COLORS[i % SIZZLE_COLORS.length];
          const size = 4 + Math.random() * 5;
          spark.style.cssText = `
            position:fixed;top:0;left:0;z-index:9999;pointer-events:none;
            width:${size}px;height:${size}px;border-radius:${Math.random() > 0.5 ? "50%" : "2px"};
            background:${color};transform:translate(${cx}px,${cy}px);
            will-change:transform,opacity;
          `;
          document.body.appendChild(spark);

          const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.4;
          const dist = 40 + Math.random() * 80;
          gsap.to(spark, {
            x: cx + Math.cos(angle) * dist,
            y: cy + Math.sin(angle) * dist - 30,
            opacity: 0,
            scale: 0.2,
            rotate: Math.random() * 360,
            duration: 0.55 + Math.random() * 0.3,
            ease: "power2.out",
            delay: Math.random() * 0.08,
            onComplete: () => spark.remove(),
          });
        }

        // "Sizzle" ring expand
        const ring = document.createElement("span");
        ring.setAttribute("aria-hidden", "true");
        ring.style.cssText = `
          position:fixed;top:0;left:0;z-index:9998;pointer-events:none;
          width:40px;height:40px;border-radius:50%;border:2px solid #f59d2a;
          transform:translate(${cx - 20}px,${cy - 20}px);will-change:transform,opacity;
        `;
        document.body.appendChild(ring);
        gsap.to(ring, {
          scale: 3.5,
          opacity: 0,
          duration: 0.5,
          ease: "power2.out",
          onComplete: () => ring.remove(),
        });
      };

      document.addEventListener("pointerdown", onCartClick, { signal: sig });

      /* ─────────────────────────────────────────────────────────────────
         3. PLATE DROP — menu/product cards enter like a plate being served
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>(".product-card").forEach((card, i) => {
        gsap.set(card, { y: 36, opacity: 0, scale: 0.94, rotation: (i % 2 === 0 ? -1 : 1) });
        tweens.push(
          gsap.to(card, {
            y: 0,
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 0.65,
            ease: "back.out(1.8)",
            delay: (i % 4) * 0.08,
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: card, start: "top 88%", once: true },
          }),
        );

        // Plate "clink" squash on land
        tweens.push(
          gsap.to(card, {
            scaleY: 0.94,
            scaleX: 1.03,
            duration: 0.07,
            ease: "power2.out",
            yoyo: true,
            repeat: 1,
            delay: (i % 4) * 0.08 + 0.6,
            scrollTrigger: { trigger: card, start: "top 88%", once: true },
          }),
        );
      });

      /* ─────────────────────────────────────────────────────────────────
         4. RECEIPT ROLL — price elements unroll from top like thermal receipt
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-price-roll]").forEach((el) => {
        gsap.set(el, { clipPath: "inset(0% 0% 100% 0%)", y: -6 });
        tweens.push(
          gsap.to(el, {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            duration: 0.55,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          }),
        );
      });

      /* ─────────────────────────────────────────────────────────────────
         5. SCROLL HEAT SHIMMER — sections get heat shimmer on first entry
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("section").forEach((section) => {
        ScrollTrigger.create({
          trigger: section,
          start: "top 60%",
          once: true,
          onEnter: () => {
            // Create a shimmer overlay
            const shimmer = document.createElement("div");
            shimmer.setAttribute("aria-hidden", "true");
            shimmer.className = "lkm-heat-shimmer";
            shimmer.style.cssText = `
              position:absolute;inset:0;pointer-events:none;z-index:2;
              background:linear-gradient(180deg,
                transparent 0%,
                rgba(216,192,160,0.06) 30%,
                rgba(255,248,230,0.1) 50%,
                rgba(216,192,160,0.06) 70%,
                transparent 100%);
              will-change:transform,opacity;opacity:0;
            `;
            const pos = getComputedStyle(section).position;
            if (pos === "static") section.style.position = "relative";
            section.appendChild(shimmer);

            gsap.timeline()
              .to(shimmer, { opacity: 1, duration: 0.2, ease: "power1.out" })
              .to(shimmer, {
                backgroundPositionY: "200%",
                duration: 0.9,
                ease: "power1.inOut",
              }, 0)
              .to(shimmer, { opacity: 0, duration: 0.4 }, 0.6)
              .call(() => shimmer.remove());
          },
        });
      });

      /* ─────────────────────────────────────────────────────────────────
         6. SAUCE DRIZZLE — SVG line draws across hero headline on load
      ───────────────────────────────────────────────────────────────── */
      const heroTitle = document.querySelector<HTMLElement>("[data-laam-hero-title]");
      if (heroTitle) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("viewBox", "0 0 400 24");
        svg.style.cssText = `
          position:absolute;bottom:-6px;left:0;width:100%;height:24px;
          pointer-events:none;overflow:visible;
        `;
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M 4 14 Q 60 4, 120 14 T 240 10 T 360 14 T 396 10");
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", "rgba(216,192,160,0.55)");
        path.setAttribute("stroke-width", "3");
        path.setAttribute("stroke-linecap", "round");
        svg.appendChild(path);
        heroTitle.style.position = "relative";
        heroTitle.appendChild(svg);

        const len = path.getTotalLength?.() ?? 400;
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        tweens.push(
          gsap.to(path, {
            strokeDashoffset: 0,
            duration: 1.8,
            ease: "power2.inOut",
            delay: 1.2,
          }),
        );
      }

      /* ─────────────────────────────────────────────────────────────────
         7. AMBIENT SIZZLE CURSOR — tiny orange drops trail behind mouse
      ───────────────────────────────────────────────────────────────── */
      if (window.matchMedia("(pointer: fine)").matches) {
        let lastX = 0, lastY = 0, frame = 0;
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          if (Math.hypot(dx, dy) < 22) return;
          lastX = e.clientX; lastY = e.clientY;

          if (frame) return;
          frame = window.requestAnimationFrame(() => {
            frame = 0;
            const drop = document.createElement("span");
            drop.setAttribute("aria-hidden", "true");
            const hue = 25 + Math.random() * 20;
            drop.style.cssText = `
              position:fixed;top:0;left:0;z-index:9995;pointer-events:none;
              width:5px;height:5px;border-radius:50%;
              background:hsla(${hue},88%,62%,0.82);
              transform:translate(${lastX}px,${lastY}px);
              will-change:transform,opacity;
            `;
            document.body.appendChild(drop);
            gsap.to(drop, {
              y: `+=${20 + Math.random() * 20}`,
              x: `+=${(Math.random() - 0.5) * 16}`,
              opacity: 0,
              scale: 0.3,
              duration: 0.55,
              ease: "power1.in",
              onComplete: () => drop.remove(),
            });
          });
        };
        window.addEventListener("pointermove", onMove, { passive: true, signal: sig });
        sig.addEventListener("abort", () => { if (frame) window.cancelAnimationFrame(frame); });
      }

      /* ─────────────────────────────────────────────────────────────────
         8. HERO SECTION — staggered entrance of info chips/badges
      ───────────────────────────────────────────────────────────────── */
      const hero = document.querySelector<HTMLElement>("[data-laam-hero]");
      if (hero) {
        // Animate the bottom row text + button on load
        const heroFade = hero.querySelector<HTMLElement>("[data-laam-hero-fade]");
        if (heroFade) {
          const kids = Array.from(heroFade.children) as HTMLElement[];
          gsap.set(kids, { y: 20, opacity: 0 });
          gsap.to(kids, {
            y: 0, opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.1,
            delay: 1.0,
            clearProps: "transform,opacity",
          });
        }
      }

      /* ─────────────────────────────────────────────────────────────────
         9. ORDER CONFIRMED PAGE — big celebration stamp
      ───────────────────────────────────────────────────────────────── */
      const confirmScope = document.querySelector<HTMLElement>("[data-celebrate-scope]");
      if (confirmScope) {
        // Confetti burst — colored food bits rain down
        const FOOD_CHARS = ["🫓", "🧆", "🌯", "⭐", "✦", "·"];
        const COLORS = ["#f59d2a", "#d8c0a0", "#c0392b", "#5b6b45", "#f4ece0", "#1a2948"];
        for (let i = 0; i < 40; i++) {
          const bit = document.createElement("span");
          bit.setAttribute("aria-hidden", "true");
          const isEmoji = i % 5 === 0;
          bit.textContent = isEmoji ? FOOD_CHARS[i % FOOD_CHARS.length] : "";
          const size = isEmoji ? 18 : 6 + Math.random() * 7;
          bit.style.cssText = `
            position:fixed;z-index:9999;pointer-events:none;
            left:${10 + Math.random() * 80}%;top:-20px;
            width:${isEmoji ? "auto" : size + "px"};
            height:${isEmoji ? "auto" : size * (Math.random() > 0.5 ? 1 : 2.2) + "px"};
            font-size:${isEmoji ? "20px" : "0"};
            border-radius:${Math.random() > 0.5 ? "50%" : "2px"};
            background:${isEmoji ? "transparent" : COLORS[i % COLORS.length]};
            will-change:transform,opacity;
          `;
          document.body.appendChild(bit);

          const delay = Math.random() * 1.2;
          gsap.to(bit, {
            y: window.innerHeight + 60,
            x: `+=${(Math.random() - 0.5) * 180}`,
            rotate: Math.random() * 720 - 360,
            opacity: 0,
            duration: 2.2 + Math.random() * 1.5,
            ease: "power1.in",
            delay,
            onComplete: () => bit.remove(),
          });
        }
      }

      /* ─────────────────────────────────────────────────────────────────
         10. GALLERY CARDS — magnetic tilt + depth shadow on hover
      ───────────────────────────────────────────────────────────────── */
      document.querySelectorAll<HTMLElement>("[data-laam-gallery-card]").forEach((card) => {
        const xTo = gsap.quickTo(card, "--card-rx", { duration: 0.35, ease: "power2.out" });
        const yTo = gsap.quickTo(card, "--card-ry", { duration: 0.35, ease: "power2.out" });
        const shadowTo = gsap.quickTo(card, "--card-shadow", { duration: 0.4, ease: "power2.out" });

        card.addEventListener("pointermove", (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          xTo(py * -10);
          yTo(px * 8);
          shadowTo(1);
        }, { signal: sig });

        card.addEventListener("pointerleave", () => {
          xTo(0); yTo(0); shadowTo(0);
        }, { signal: sig });
      });

      /* ─────────────────────────────────────────────────────────────────
         11. STEP LIST IN BUILD SECTION — number stamp each step as active
      ───────────────────────────────────────────────────────────────── */
      const buildSection = document.querySelector<HTMLElement>("[data-laam-build]");
      if (buildSection) {
        // Observe active step changes and stamp-animate the number
        const observer = new MutationObserver((mutations) => {
          mutations.forEach((m) => {
            if (m.type === "attributes" && m.attributeName === "class") {
              const el = m.target as HTMLElement;
              if (el.classList.contains("is-active")) {
                const num = el.querySelector<HTMLElement>(".laam-build-num");
                if (num) {
                  gsap.fromTo(
                    num,
                    { scale: 1.6, color: "#f59d2a" },
                    { scale: 1, color: "#d8c0a0", duration: 0.4, ease: "back.out(2)" },
                  );
                }
              }
            }
          });
        });

        buildSection.querySelectorAll("[data-laam-build-step]").forEach((step) => {
          observer.observe(step, { attributes: true });
        });
        sig.addEventListener("abort", () => observer.disconnect());
      }

      /* ─────────────────────────────────────────────────────────────────
         12. FOOTER YALLA — letters animate on scroll like a neon sign flicker
      ───────────────────────────────────────────────────────────────── */
      const yallaEl = document.querySelector<HTMLElement>("[data-laam-end-big]");
      if (yallaEl) {
        ScrollTrigger.create({
          trigger: yallaEl,
          start: "top 80%",
          once: true,
          onEnter: () => {
            // Brief neon flicker before settling
            gsap.timeline()
              .to(yallaEl, { opacity: 0.2, duration: 0.06 })
              .to(yallaEl, { opacity: 1, duration: 0.08 })
              .to(yallaEl, { opacity: 0.4, duration: 0.05 })
              .to(yallaEl, { opacity: 1, duration: 0.1 })
              .to(yallaEl, { opacity: 0.7, duration: 0.04 })
              .to(yallaEl, { opacity: 1, duration: 0.06 });
          },
        });
      }

      /* ── Refresh ── */
      const refresh = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
      document.fonts?.ready.then(refresh).catch(() => {});
      window.addEventListener("load", refresh, { signal: sig });
      const settle = window.setTimeout(refresh, 600);

      dispose = () => {
        window.clearTimeout(settle);
        ctrl.abort();
        tweens.forEach((t) => t.kill());
        // Remove any leftover DOM elements
        document.querySelectorAll(".lkm-steam, .lkm-heat-shimmer").forEach((el) => el.remove());
        unsubLenis();
        ScrollTrigger.getAll().forEach((st) => st.kill());
      };
    })();

    return () => { cancelled = true; dispose(); };
  }, [pathname]);

  return null;
}
