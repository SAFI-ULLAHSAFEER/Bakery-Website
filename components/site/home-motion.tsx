"use client";

import { useEffect } from "react";
import { onLenis } from "@/lib/lenis-store";

/**
 * HomeMotion — full signature scroll/motion layer for the LAAM homepage:
 *  - hero letter drop-in after the intro + jelly hover on letters
 *  - hero scroll scrub (letters drift/fade, medallion sinks, cue fades)
 *  - GSAP-driven marquee ribbons with scroll-velocity boost, direction flip + skew
 *  - masked line reveals on section headings
 *  - word-by-word paragraph scrub
 *  - pinned shawarma build sequence (layers + steps + progress bar + ready badge)
 *  - pinned horizontal menu gallery with card scrub + image counter-parallax
 *  - stamp-card scrub, hours stagger, rotating disc scrub, footer YALLA letters
 */
export function HomeMotion() {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let dispose = () => {};
    root.classList.add("laam-anim");

    (async () => {
      let gsap: typeof import("gsap").gsap;
      let ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
      let SplitText: typeof import("gsap/SplitText").SplitText;
      try {
        [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("gsap/SplitText"),
        ]);
      } catch {
        root.classList.remove("laam-anim", "laam-anim-ready");
        return;
      }
      if (cancelled) return;

      const scope = document.querySelector<HTMLElement>("[data-laam-home]");
      if (!scope) return;

      gsap.registerPlugin(ScrollTrigger, SplitText);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const sig = new AbortController().signal;
      const cleanups: Array<() => void> = [];
      const isRtl = root.dir === "rtl";
      let marqueeTick: ((time: number) => void) | null = null;
      let mm: ReturnType<typeof gsap.matchMedia> | null = null;

      const unsubLenis = onLenis((lenis) => {
        if (lenis) lenis.on("scroll", ScrollTrigger.update);
      });
      cleanups.push(unsubLenis);

      const onIntroDone = () => {
        window.setTimeout(() => ScrollTrigger.refresh(), 80);
      };
      window.addEventListener("sba:intro-done", onIntroDone);
      cleanups.push(() => window.removeEventListener("sba:intro-done", onIntroDone));

      const ctx = gsap.context(() => {
        /* ── 1. HERO ENTRANCE (after intro) ─────────────────────────────── */
        const hero = scope.querySelector<HTMLElement>("[data-laam-hero]");
        const letters = hero ? Array.from(hero.querySelectorAll<HTMLElement>(".hero-letter")) : [];
        const medallion = hero?.querySelector<HTMLElement>("[data-hero-medallion]") ?? null;
        const orbitLayer = hero?.querySelector<HTMLElement>("[data-orbit-layer]") ?? null;
        const orbitItems = orbitLayer
          ? Array.from(orbitLayer.querySelectorAll<HTMLElement>(".orbit-a, .orbit-b, .orbit-c, .orbit-d"))
          : [];
        const heroBottom = hero?.querySelector<HTMLElement>("[data-hero-bottom]") ?? null;
        const bottomKids = heroBottom ? (Array.from(heroBottom.children) as HTMLElement[]) : [];

        if (hero) {
          if (letters.length) gsap.set(letters, { yPercent: -170, rotate: 0, autoAlpha: 0, transformOrigin: "50% 100%" });
          if (medallion) gsap.set(medallion, { autoAlpha: 0, scale: 0.55, rotate: -22 });
          if (orbitItems.length) gsap.set(orbitItems, { autoAlpha: 0 });
          if (bottomKids.length) gsap.set(bottomKids, { y: 26, autoAlpha: 0 });
          root.classList.add("laam-anim-ready");

          const playHero = () => {
            const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
            if (letters.length) {
              tl.fromTo(
                letters,
                { yPercent: -170, autoAlpha: 0, rotate: () => gsap.utils.random(-24, 24) },
                {
                  yPercent: 0,
                  autoAlpha: 1,
                  rotate: 0,
                  duration: 1.15,
                  ease: "back.out(1.6)",
                  stagger: { each: 0.075, from: "center" },
                },
                0,
              );
            }
            if (medallion) {
              tl.fromTo(
                medallion,
                { autoAlpha: 0, scale: 0.55, rotate: -22 },
                { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.05, ease: "back.out(1.7)" },
                0.32,
              );
            }
            if (orbitItems.length) {
              tl.fromTo(
                orbitItems,
                { autoAlpha: 0 },
                { autoAlpha: 1, duration: 0.8, stagger: 0.08, ease: "power2.out" },
                0.5,
              );
            }
            if (bottomKids.length) {
              tl.fromTo(
                bottomKids,
                { y: 26, autoAlpha: 0 },
                { y: 0, autoAlpha: 1, duration: 0.85, stagger: 0.1, ease: "power3.out", clearProps: "transform,opacity" },
                0.5,
              );
            }
            return tl;
          };

          let seen = false;
          try {
            seen = sessionStorage.getItem("laam_intro_v1") === "1";
          } catch {}
          const noIntro =
            seen ||
            new URLSearchParams(window.location.search).has("nointro") ||
            root.hasAttribute("data-intro-skip");

          if (noIntro) {
            const timer = window.setTimeout(playHero, 320);
            cleanups.push(() => window.clearTimeout(timer));
          } else {
            let played = false;
            const start = () => {
              if (played) return;
              played = true;
              playHero();
            };
            window.addEventListener("sba:intro-done", start, { once: true });
            const fallback = window.setTimeout(start, 7200);
            cleanups.push(() => {
              window.removeEventListener("sba:intro-done", start);
              window.clearTimeout(fallback);
            });
          }

          /* Jelly hover on hero letters */
          if (window.matchMedia("(pointer: fine)").matches) {
            const title = hero.querySelector<HTMLElement>(".hero-title");
            if (title) {
              let last: HTMLElement | null = null;
              title.addEventListener(
                "pointermove",
                (event) => {
                  const letter = (event.target as Element | null)?.closest<HTMLElement>(".hero-letter");
                  if (!letter || letter === last) return;
                  last = letter;
                  if (gsap.isTweening(letter)) return;
                  gsap.fromTo(
                    letter,
                    { y: 0, scaleY: 1 },
                    {
                      y: "-0.15em",
                      scaleY: 1.12,
                      color: "#D8C0A0",
                      duration: 0.2,
                      yoyo: true,
                      repeat: 1,
                      ease: "power2.out",
                      transformOrigin: "50% 100%",
                      clearProps: "transform,color",
                    },
                  );
                },
                { signal: sig },
              );
              title.addEventListener("pointerleave", () => (last = null), { signal: sig });
            }
          }

          /* Hero scroll scrub — explicit from values so it aligns with the entrance end state */
          const heroTl = gsap.timeline({
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
          });
          if (letters.length) {
            heroTl.fromTo(letters, { yPercent: 0 }, { yPercent: -46, stagger: { each: 0.03, from: "start" }, ease: "none" }, 0);
          }
          if (medallion) {
            heroTl.fromTo(medallion, { yPercent: 0, scale: 1 }, { yPercent: 22, scale: 0.8, ease: "none" }, 0);
          }
          if (orbitLayer) heroTl.fromTo(orbitLayer, { opacity: 1 }, { opacity: 0.2, ease: "none" }, 0);
          if (heroBottom) heroTl.to(heroBottom, { autoAlpha: 0, y: -34, ease: "power1.in", duration: 0.42 }, 0);
        }

        /* ── 2. MARQUEE RIBBONS — velocity boost + direction + skew ─────── */
        const ribbons = Array.from(scope.querySelectorAll<HTMLElement>("[data-laam-marquee]"));
        if (ribbons.length) {
          root.classList.add("laam-marquee-gsap");
          const items = ribbons.map((el) => {
            const half = Math.max(1, el.scrollWidth / 2);
            const reverse = el.dataset.marqueeDir === "reverse";
            return {
              el,
              speed: parseFloat(el.dataset.marqueeSpeed || "85"),
              dir: reverse ? 1 : -1,
              half,
              x: reverse ? -half : 0,
              skew: gsap.quickTo(el, "skewX", { duration: 0.5, ease: "power2.out" }),
            };
          });
          let boost = 0;
          let direction = 1;
          let lastT = 0;
          marqueeTick = (time: number) => {
            const dt = Math.min(0.05, Math.max(0.001, time - lastT));
            lastT = time;
            const factor = 1 + boost;
            for (const it of items) {
              it.x += it.speed * factor * dt * it.dir * direction;
              if (it.dir < 0) {
                if (it.x <= -it.half) it.x += it.half;
              } else if (it.x >= 0) {
                it.x -= it.half;
              }
              gsap.set(it.el, { x: it.x });
            }
            boost *= 0.94;
            if (boost < 0.001) boost = 0;
          };
          gsap.ticker.add(marqueeTick);
          const velTrigger = ScrollTrigger.create({
            onUpdate(self) {
              const v = self.getVelocity();
              direction = self.direction === -1 ? -1 : 1;
              boost = Math.min(4, Math.abs(v) * 0.012);
              const skew = gsap.utils.clamp(-7, 7, v * 0.004);
              items.forEach((it) => it.skew(skew));
            },
          });
          cleanups.push(() => {
            if (marqueeTick) gsap.ticker.remove(marqueeTick);
            velTrigger.kill();
            root.classList.remove("laam-marquee-gsap");
            items.forEach((it) => gsap.set(it.el, { clearProps: "transform" }));
          });
        }

        /* ── 3. MASKED LINE REVEALS ON HEADINGS ─────────────────────────── */
        scope.querySelectorAll<HTMLElement>("[data-split-lines]").forEach((el) => {
          if (isRtl) {
            gsap.from(el, {
              y: 34,
              autoAlpha: 0,
              duration: 0.9,
              ease: "expo.out",
              scrollTrigger: { trigger: el, start: "top 86%", once: true },
            });
            return;
          }
          try {
            SplitText.create(el, {
              type: "lines",
              mask: "lines",
              linesClass: "laam-split-line",
              autoSplit: true,
              onSplit(self) {
                return gsap.from(self.lines, {
                  yPercent: 115,
                  duration: 1.05,
                  stagger: 0.1,
                  ease: "expo.out",
                  scrollTrigger: { trigger: el, start: "top 86%", once: true },
                  onComplete() {
                    self.lines.forEach((line) => {
                      const node = line as HTMLElement;
                      node.style.overflow = "visible";
                      const mask = node.parentElement;
                      if (mask && mask !== el) mask.style.overflow = "visible";
                    });
                  },
                });
              },
            });
          } catch {
            gsap.from(el, {
              y: 30,
              autoAlpha: 0,
              duration: 0.8,
              ease: "expo.out",
              scrollTrigger: { trigger: el, start: "top 86%", once: true },
            });
          }
        });

        /* ── 4. WORD-BY-WORD PARAGRAPH SCRUB ────────────────────────────── */
        scope.querySelectorAll<HTMLElement>("[data-laam-words]").forEach((el) => {
          try {
            SplitText.create(el, {
              type: "words",
              wordsClass: "laam-word",
              autoSplit: true,
              onSplit(self) {
                gsap.set(self.words, { opacity: 0.16 });
                return gsap.to(self.words, {
                  opacity: 1,
                  stagger: 0.08,
                  ease: "none",
                  scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 55%", scrub: 0.6 },
                });
              },
            });
          } catch {
            /* leave text readable */
          }
        });

        /* ── 5. PINNED SHAWARMA BUILD SEQUENCE ──────────────────────────── */
        const buildPin = scope.querySelector<HTMLElement>("[data-build-pin]");
        if (buildPin) {
          const stage = buildPin.querySelector<HTMLElement>("[data-build-stage]");
          const layers = ["khubz", "chicken", "sauce", "pickles", "fries", "wrap"].map(
            (id) => stage?.querySelector<HTMLElement>(`[data-shawarma-layer="${id}"]`) ?? null,
          );
          const steps = Array.from(buildPin.querySelectorAll<HTMLElement>("[data-build-step]"));
          const bar = buildPin.querySelector<HTMLElement>("[data-build-bar]");
          const ready = buildPin.querySelector<HTMLElement>("[data-build-ready]");
          const span = 0.62;
          const total = span * layers.length + 1.0;

          steps.forEach((s) => gsap.set(s, { opacity: 0, x: -22 }));
          if (bar) gsap.set(bar, { scaleX: 0, transformOrigin: isRtl ? "right center" : "left center" });

          const tl = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
              trigger: buildPin,
              start: "top top",
              end: () => "+=" + Math.round(window.innerHeight * (window.innerWidth < 1024 ? 2.6 : 3.2)),
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate(self) {
                const p = self.progress;
                steps.forEach((s, i) => {
                  const on = p >= Math.min(0.95, (i * span + 0.08) / total);
                  if (on !== s.classList.contains("is-active")) s.classList.toggle("is-active", on);
                  if (on) s.style.setProperty("--step-on", "1");
                });
              },
            },
          });

          steps.forEach((s, i) => {
            tl.to(s, { opacity: 1, x: 0, duration: 0.34 }, i === 0 ? 0.02 : i * span - 0.1);
          });
          const entrances = [
            { x: 0, y: -64, rotation: -3, scale: 0.9 },
            { x: -130, y: 26, rotation: -8, scale: 0.92 },
            { x: 34, y: -96, rotation: 5, scale: 0.86 },
            { x: 136, y: -20, rotation: 8, scale: 0.92 },
            { x: -116, y: -118, rotation: -14, scale: 0.8 },
            { x: 168, y: 42, rotation: 14, scale: 0.84 },
          ];
          layers.forEach((layer, i) => {
            if (!layer) return;
            const from = entrances[i] ?? { x: 0, y: 80, rotation: 0, scale: 0.9 };
            tl.fromTo(
              layer,
              { autoAlpha: 0, ...from, transformOrigin: "50% 70%" },
              {
                autoAlpha: 1,
                x: 0,
                y: 0,
                rotation: 0,
                scale: 1,
                duration: 0.52,
                ease: "back.out(1.8)",
              },
              i * span,
            );
            const pieces = Array.from(layer.querySelectorAll<HTMLElement>("[data-sh-piece]"));
            if (pieces.length) {
              tl.fromTo(
                pieces,
                { autoAlpha: 0, y: -34, scale: 0.65 },
                { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.05 },
                i * span + 0.06,
              );
            }
          });
          const openLayers = layers.slice(0, -1).filter((el): el is HTMLElement => Boolean(el));
          if (openLayers.length) {
            tl.to(
              openLayers,
              { autoAlpha: 0, y: 30, scale: 0.86, duration: 0.3, stagger: 0.02, ease: "power2.in" },
              (layers.length - 1) * span - 0.06,
            );
          }
          if (bar) tl.to(bar, { scaleX: 1, ease: "none", duration: total }, 0);
          if (ready) {
            tl.fromTo(
              ready,
              { autoAlpha: 0, scale: 0.72, y: 14 },
              { autoAlpha: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(2)" },
              total - 0.72,
            );
          }
        }

        /* ── 6. PINNED HORIZONTAL MENU GALLERY ──────────────────────────── */
        const galleryPin = scope.querySelector<HTMLElement>("[data-gallery-pin]");
        const galleryTrack = scope.querySelector<HTMLElement>("[data-gallery-track]");
        const galleryViewport = scope.querySelector<HTMLElement>("[data-gallery-viewport]");
        if (galleryPin && galleryTrack && galleryViewport) {
          mm = gsap.matchMedia();
          mm.add("(min-width: 768px)", () => {
            galleryViewport.style.overflowX = "hidden";
            const cards = Array.from(galleryTrack.querySelectorAll<HTMLElement>("[data-gallery-card]"));
            const dist = () => Math.max(0, galleryTrack.scrollWidth - window.innerWidth + 48);
            const tween = gsap.to(galleryTrack, {
              x: () => -dist(),
              ease: "none",
              scrollTrigger: {
                trigger: galleryPin,
                start: "top top",
                end: () => "+=" + Math.max(1, dist()),
                pin: true,
                scrub: 1,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });
            cards.forEach((card) => {
              const img = card.querySelector<HTMLElement>("[data-gallery-img]");
              const title = card.querySelector<HTMLElement>("[data-gallery-title]");
              gsap.fromTo(
                card,
                { rotate: 5, scale: 0.88 },
                {
                  rotate: 0,
                  scale: 1,
                  ease: "none",
                  scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "center center", scrub: true },
                },
              );
              if (img) {
                gsap.fromTo(
                  img,
                  { xPercent: -7 },
                  {
                    xPercent: 7,
                    ease: "none",
                    scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
                  },
                );
              }
              if (title) {
                gsap.from(title, {
                  yPercent: 70,
                  autoAlpha: 0,
                  duration: 0.5,
                  ease: "power3.out",
                  scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 74%", toggleActions: "play none none reverse" },
                });
              }
            });
            return () => {
              galleryViewport.style.overflowX = "";
              gsap.set(galleryTrack, { clearProps: "transform" });
            };
          });
        }

        /* ── 7. STAMP CARD SCRUB ────────────────────────────────────────── */
        scope.querySelectorAll<HTMLElement>("[data-laam-stamp]").forEach((el) => {
          gsap.fromTo(
            el,
            { scale: 0.8, rotate: -6, autoAlpha: 0.35 },
            {
              scale: 1,
              rotate: 0,
              autoAlpha: 1,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: true },
            },
          );
        });

        /* ── 8. HOURS ROWS + ROTATING DISC + STORY STEPS ────────────────── */
        scope.querySelectorAll<HTMLElement>("[data-hours-row]").forEach((row, i) => {
          gsap.from(row, {
            y: 26,
            autoAlpha: 0,
            duration: 0.8,
            ease: "expo.out",
            delay: i * 0.1,
            scrollTrigger: { trigger: row, start: "top 88%", once: true },
          });
        });
        scope.querySelectorAll<HTMLElement>("[data-laam-disc]").forEach((el) => {
          gsap.fromTo(
            el,
            { scale: 0.55, rotate: -30 },
            {
              scale: 1,
              rotate: 20,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: true },
            },
          );
        });
        scope.querySelectorAll<HTMLElement>("[data-laam-stagger]").forEach((list) => {
          const kids = Array.from(list.children) as HTMLElement[];
          if (!kids.length) return;
          gsap.from(kids, {
            y: 24,
            autoAlpha: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: { trigger: list, start: "top 88%", once: true },
          });
        });

        /* ── 9. FOOTER YALLA! LETTERS ───────────────────────────────────── */
        const yalla = document.querySelector<HTMLElement>("[data-laam-yalla]");
        if (yalla) {
          const yallaLetters = Array.from(yalla.querySelectorAll<HTMLElement>(".yalla-letter"));
          if (yallaLetters.length) {
            gsap.from(yallaLetters, {
              yPercent: 115,
              autoAlpha: 0,
              rotate: 9,
              duration: 0.9,
              stagger: 0.07,
              ease: "back.out(1.6)",
              scrollTrigger: { trigger: yalla, start: "top 90%", once: true },
              clearProps: "transform,opacity",
            });
          }
        }
      }, scope);

      const refresh = () => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      };
      document.fonts?.ready.then(refresh).catch(() => {});
      window.addEventListener("load", refresh, { signal: sig });
      const settle = window.setTimeout(refresh, 500);

      dispose = () => {
        window.clearTimeout(settle);
        cleanups.forEach((fn) => fn());
        if (mm) mm.revert();
        ctx.revert();
        root.classList.remove("laam-anim", "laam-anim-ready", "laam-marquee-gsap");
      };
    })().catch(() => {
      root.classList.remove("laam-anim", "laam-anim-ready", "laam-marquee-gsap");
    });

    return () => {
      cancelled = true;
      dispose();
      root.classList.remove("laam-anim", "laam-anim-ready", "laam-marquee-gsap");
    };
  }, []);

  return null;
}
