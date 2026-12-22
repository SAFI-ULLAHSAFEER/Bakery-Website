"use client";

import { useEffect } from "react";
import { onLenis } from "@/lib/lenis-store";

type SplitTextInstance = {
  chars: HTMLElement[];
  lines: HTMLElement[];
  masks?: HTMLElement[];
  revert: () => void;
};

function splitWords(el: HTMLElement | null | undefined): HTMLElement[] {
  if (!el) return [];
  const existing = el.querySelectorAll<HTMLElement>(".def-word");
  if (existing.length) return Array.from(existing);

  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  if (!text) return [];
  el.setAttribute("aria-label", text);
  el.textContent = "";

  const nodes: HTMLElement[] = [];
  text.split(" ").forEach((word, index, arr) => {
    const span = document.createElement("span");
    span.className = "def-word";
    span.textContent = word;
    el.appendChild(span);
    if (index < arr.length - 1) el.appendChild(document.createTextNode(" "));
    nodes.push(span);
  });
  return nodes;
}

export function HomeCinematic() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scope = document.querySelector<HTMLElement>("[data-laam-home]");
    if (!scope) return;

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

      const root = document.documentElement;
      const isRtl = root.dir === "rtl";
      const splits: SplitTextInstance[] = [];
      const motionController = new AbortController();
      const marqueeTweens: ReturnType<typeof gsap.to>[] = [];
      let marqueeTicker: (() => void) | null = null;
      let marqueeTrigger: ReturnType<typeof ScrollTrigger.create> | null = null;
      let mm: ReturnType<typeof gsap.matchMedia> | null = null;
      let cancelIntroWait = () => {};

      const q = <T extends Element = HTMLElement>(selector: string, parent: ParentNode = scope) =>
        parent.querySelector<T>(selector);
      const qa = <T extends Element = HTMLElement>(selector: string, parent: ParentNode = scope) =>
        Array.from(parent.querySelectorAll<T>(selector));

      const revealMasks = (instance: SplitTextInstance) => {
        (instance.masks ?? []).forEach((m) => (m.style.overflow = "visible"));
        instance.lines.forEach((l) => (l.style.overflow = "visible"));
      };

      const attachJelly = (el: HTMLElement | null, selector: string, hoverColor = "#D8C0A0") => {
        if (!el || !window.matchMedia("(pointer: fine)").matches) return;
        el.addEventListener(
          "pointermove",
          (event) => {
            const target = event.target as Element | null;
            const char = target?.closest<HTMLElement>(selector);
            if (!char || !el.contains(char) || gsap.isTweening(char)) return;
            gsap.fromTo(
              char,
              { y: 0, scaleY: 1 },
              {
                y: "-0.18em",
                scaleY: 1.12,
                duration: 0.2,
                yoyo: true,
                repeat: 1,
                ease: "power2.out",
                transformOrigin: "50% 100%",
                color: hoverColor,
                clearProps: "color",
              },
            );
          },
          { signal: motionController.signal },
        );
      };

      const unsubscribeLenis = onLenis((lenis) => {
        if (lenis) lenis.on("scroll", ScrollTrigger.update);
      });

      const ctx = gsap.context(() => {
        /* ---------------------------------- hero ---------------------------------- */
        const hero = q("[data-laam-hero]");
        if (hero) {
          const bigTitle = q("[data-laam-hero-title]", hero);
          let heroSplit: SplitTextInstance | null = null;
          if (bigTitle && !isRtl) {
            try {
              heroSplit = SplitText.create(bigTitle, {
                type: "lines,chars",
                mask: "lines",
                linesClass: "ed-line",
                charsClass: "ed-char",
                autoSplit: true,
              }) as unknown as SplitTextInstance;
              splits.push(heroSplit);
            } catch {}
          }

          const chars = heroSplit?.chars ?? [];
          if (chars.length) {
            gsap.set(chars, {
              yPercent: 120,
              rotate: () => gsap.utils.random(-12, 12),
              opacity: 0,
              transformOrigin: "50% 100%",
            });
          }

          const heroLogo = q("[data-laam-hero-center]", hero);
          const heroFades = qa("[data-laam-hero-fade]", hero);
          const heroOrbits = qa("[data-laam-orbit]", hero);

          const intro = gsap.timeline({ defaults: { ease: "power3.out" }, paused: true, delay: 0.08 });
          if (chars.length) {
            intro.to(
              chars,
              {
                yPercent: 0,
                rotate: 0,
                opacity: 1,
                duration: 1.05,
                stagger: 0.06,
                ease: "back.out(1.6)",
                onComplete: () => {
                  if (heroSplit) revealMasks(heroSplit);
                },
              },
              0,
            );
          }
          if (heroLogo) {
            intro.from(heroLogo, { scale: 0.72, y: 40, opacity: 0, rotation: -8, duration: 1.1, ease: "back.out(1.5)" }, 0.14);
          }
          if (heroFades.length) {
            intro.from(heroFades, { y: 24, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.28);
          }
          if (heroOrbits.length) {
            intro.from(heroOrbits, { scale: 0, opacity: 0, duration: 0.7, stagger: 0.08, ease: "back.out(2)" }, 0.45);
          }

          attachJelly(bigTitle, ".ed-char", "#D8C0A0");

          // Playful interactive tap/click impulse on the hero centerpiece (like Bar Topas 3D click)
          if (heroLogo) {
            heroLogo.addEventListener(
              "click",
              () => {
                gsap.fromTo(
                  heroLogo,
                  { rotation: 0, scale: 1 },
                  {
                    rotation: 360,
                    scale: 1.08,
                    duration: 1.2,
                    ease: "back.out(1.6)",
                    onComplete: () => {
                      gsap.set(heroLogo, { rotation: 0, scale: 1 });
                    },
                  },
                );
                heroOrbits.forEach((orb, idx) => {
                  const dir = idx % 2 === 0 ? 1 : -1;
                  gsap.fromTo(
                    orb,
                    { y: 0, scale: 1 },
                    {
                      y: -26 * dir,
                      scale: 1.16,
                      duration: 0.3,
                      yoyo: true,
                      repeat: 1,
                      ease: "power2.out",
                    },
                  );
                });
              },
              { signal: motionController.signal },
            );
          }

          // Hero scroll parallax
          if (heroLogo) {
            gsap.to(heroLogo, {
              yPercent: -12,
              scale: 1.06,
              rotation: 6,
              ease: "none",
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
            });
          }
          if (bigTitle) {
            gsap.to(bigTitle, {
              yPercent: 18,
              opacity: 0.25,
              ease: "none",
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
            });
          }

          if (root.dataset.intro === "active") {
            let fired = false;
            const run = () => {
              if (fired) return;
              fired = true;
              window.clearTimeout(fallback);
              window.removeEventListener("sba:intro-done", run);
              intro.play(0);
              ScrollTrigger.refresh();
            };
            const fallback = window.setTimeout(run, 5000);
            window.addEventListener("sba:intro-done", run, { signal: motionController.signal });
            cancelIntroWait = () => {
              window.clearTimeout(fallback);
              window.removeEventListener("sba:intro-done", run);
            };
          } else {
            intro.play(0);
          }
        }

        /* -------------------------- split-char scroll titles ---------------------- */
        qa("[data-laam-split]").forEach((heading) => {
          const jellyColor = heading.dataset.laamJellyColor || "#D8C0A0";
          if (!isRtl) {
            try {
              const split = SplitText.create(heading, {
                type: "lines,chars",
                mask: "lines",
                linesClass: "ed-line",
                charsClass: "ed-char",
                autoSplit: true,
                onSplit: (self) => {
                  const inst = self as unknown as SplitTextInstance;
                  return gsap.from(inst.chars, {
                    yPercent: 115,
                    rotation: () => gsap.utils.random(-12, 12),
                    duration: 1,
                    ease: "back.out(1.4)",
                    stagger: { each: 0.022, from: "start" },
                    scrollTrigger: { trigger: heading, start: "top 86%", once: true },
                    onComplete: () => revealMasks(inst),
                  });
                },
              }) as unknown as SplitTextInstance;
              splits.push(split);
              attachJelly(heading, ".ed-char", jellyColor);
              return;
            } catch {}
          }
          gsap.from(heading, {
            y: 36,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 86%", once: true },
          });
        });

        /* -------------------------- script horizontal wipe ------------------------ */
        qa("[data-laam-wipe]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: isRtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)", x: isRtl ? 20 : -20 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              x: 0,
              duration: 1.15,
              ease: "expo.out",
              scrollTrigger: { trigger: el, start: "top 84%", once: true },
            },
          );
        });

        /* ----------------------- story section food card reveals ----------------- */
        // Left card — flies in from left with 3D rotation
        qa("[data-story-reveal='left']").forEach((el) => {
          gsap.set(el, { x: -120, rotation: -22, scale: 0.7, opacity: 0, transformPerspective: 800, rotateY: -35 });
          gsap.to(el, {
            x: 0, rotation: 0, scale: 1, opacity: 1, rotateY: 0,
            duration: 1.2, ease: "back.out(1.5)",
            scrollTrigger: { trigger: el.closest("section") ?? el, start: "top 72%", once: true },
          });
        });
        // Right card — flies in from right
        qa("[data-story-reveal='right']").forEach((el) => {
          gsap.set(el, { x: 120, rotation: 18, scale: 0.7, opacity: 0, transformPerspective: 800, rotateY: 35 });
          gsap.to(el, {
            x: 0, rotation: 0, scale: 1, opacity: 1, rotateY: 0,
            duration: 1.2, ease: "back.out(1.5)", delay: 0.15,
            scrollTrigger: { trigger: el.closest("section") ?? el, start: "top 72%", once: true },
          });
        });
        // Top item — drops from above
        qa("[data-story-reveal='top']").forEach((el) => {
          gsap.set(el, { y: -80, scale: 0.5, opacity: 0, rotation: -20 });
          gsap.to(el, {
            y: 0, scale: 1, opacity: 1, rotation: 0,
            duration: 1.0, ease: "back.out(2)", delay: 0.3,
            scrollTrigger: { trigger: el.closest("section") ?? el, start: "top 70%", once: true },
          });
        });
        // Spin items — pop in with rotation, then idle float
        qa("[data-story-reveal='spin']").forEach((el, i) => {
          gsap.set(el, { scale: 0, rotation: i % 2 === 0 ? -180 : 180, opacity: 0 });
          gsap.to(el, {
            scale: 1, rotation: i % 2 === 0 ? -8 : 12, opacity: 1,
            duration: 0.85, ease: "back.out(2.2)", delay: 0.4 + i * 0.15,
            scrollTrigger: { trigger: el.closest("section") ?? el, start: "top 72%", once: true },
            onComplete: () => {
              gsap.to(el, {
                y: i % 2 === 0 ? -12 : 10,
                rotation: i % 2 === 0 ? -14 : 18,
                duration: 2.8 + i * 0.4,
                ease: "sine.inOut", repeat: -1, yoyo: true,
              });
            },
          });
        });

        /* -------------------- stamp card word-by-word scrub reveal ---------------- */
        qa("[data-laam-words]").forEach((el) => {
          const words = splitWords(el);
          if (!words.length) return;
          gsap.set(words, { opacity: 0.16 });
          gsap.to(words, {
            opacity: 1,
            stagger: 0.06,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 50%", scrub: 0.35 },
          });
        });

        /* --------------------------- tilted photo parallax ------------------------ */
        qa("[data-laam-float]").forEach((el) => {
          const yAmt = Number(el.dataset.laamFloat) || 40;
          const rotAmt = Number(el.dataset.laamRot) || 0;
          gsap.fromTo(
            el,
            { y: yAmt, rotation: rotAmt - 4 },
            {
              y: -yAmt,
              rotation: rotAmt + 4,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        /* ---------------------------- brush stroke draw --------------------------- */
        qa<SVGGeometryElement>("[data-laam-draw]").forEach((path) => {
          try {
            const len = path.getTotalLength();
            gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
            gsap.to(path, {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: { trigger: path.closest("svg") ?? path, start: "top 85%", end: "bottom 55%", scrub: 0.5 },
            });
          } catch {}
        });

        /* ------------------------------ reveal groups ----------------------------- */
        qa("[data-laam-group]").forEach((group) => {
          const items = qa("[data-laam-item]", group);
          gsap.from(items.length ? items : [group], {
            y: 38,
            opacity: 0,
            duration: 0.85,
            ease: "back.out(1.4)",
            stagger: 0.1,
            clearProps: "transform",
            scrollTrigger: { trigger: group, start: "top 84%", once: true },
          });
        });

        /* ---------------------- scroll-velocity ribbon & name tickers ------------- */
        const tracks = qa(".laam-ribbon-track, .laam-names-track");
        tracks.forEach((track) => {
          const kids = Array.from(track.children).filter((c): c is HTMLElement => c instanceof HTMLElement);
          if (kids.length < 2) return;
          const width = kids[1].offsetLeft - kids[0].offsetLeft;
          if (!width) return;
          const reverse = track.classList.contains("laam-ribbon-track--rev") || track.classList.contains("laam-names-track--rev");
          gsap.set(track, { x: reverse ? -width : 0 });
          marqueeTweens.push(
            gsap.to(track, {
              x: reverse ? 0 : -width,
              duration: width / 95,
              ease: "none",
              repeat: -1,
            }),
          );
        });

        if (marqueeTweens.length) {
          root.classList.add("laam-marquee-gsap");
          const ribbonSkew = qa(".laam-ribbon").map((r) => gsap.quickTo(r, "skewX", { duration: 0.5, ease: "power2.out" }));
          let boost = 1;
          marqueeTrigger = ScrollTrigger.create({
            onUpdate: (self) => {
              const vel = self.getVelocity();
              boost = 1 + Math.min(4.5, Math.abs(vel) / 320);
              const skew = gsap.utils.clamp(-4, 4, vel * 0.0025);
              ribbonSkew.forEach((set) => set(skew));
            },
          });
          marqueeTicker = () => {
            boost += (1 - boost) * 0.06;
            marqueeTweens.forEach((t) => t.timeScale(boost));
          };
          gsap.ticker.add(marqueeTicker);
        }

        /* ------------------------------ build helpers ----------------------------- */
        const buildSection = q("[data-laam-build]");
        const buildTools = (sec: HTMLElement) => {
          const steps = qa("[data-laam-build-step]", sec);
          const bar = q("[data-laam-build-bar]", sec);
          const ready = q("[data-laam-build-ready]", sec);
          const particles = qa("[data-shawarma-particle]", sec);
          const setStep = (idx: number) => {
            steps.forEach((s, i) => s.classList.toggle("is-active", i === idx));
          };
          const burst = () => {
            if (!particles.length) return;
            gsap.fromTo(
              particles,
              { autoAlpha: 1, x: 0, y: 0, scale: 0.35, rotate: 0 },
              {
                x: () => gsap.utils.random(-170, 170),
                y: () => gsap.utils.random(-150, 50),
                scale: () => gsap.utils.random(0.5, 1.2),
                rotate: () => gsap.utils.random(-90, 90),
                autoAlpha: 0,
                duration: 0.9,
                ease: "power2.out",
                stagger: { each: 0.012, from: "random" },
                overwrite: true,
              },
            );
          };
          return { steps, bar, ready, particles, setStep, burst };
        };

        /* ------------------------- desktop pinned scenes -------------------------- */
        mm = gsap.matchMedia();
        mm.add("(min-width: 1024px)", () => {
          // Subtle scroll-driven rotation on the tilted topbar oval logo badge
          const logoSpin = document.querySelector<HTMLElement>("[data-laam-logo-spin]");
          if (logoSpin) {
            gsap.to(logoSpin, {
              rotation: 12,
              ease: "none",
              scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.6 },
            });
          }

          // 1. Build section — sticky inner div, layers animate on scroll through section
          if (buildSection) {
            const inner = q("[data-laam-build-inner]", buildSection);
            const tools = buildTools(buildSection);

            const LAYER_IDS = ["khubz", "chicken", "sauce", "pickles", "fries", "wrap"] as const;
            const layerEls = LAYER_IDS.map((id) =>
              buildSection.querySelector<HTMLElement>(`[data-shawarma-layer="${id}"]`),
            );

            if (inner) {
              tools.setStep(0);

              // Use CSS sticky instead of GSAP pin — no spacer div, no blank background
              inner.style.position = "sticky";
              inner.style.top = "0px";
              // Section must be tall enough for 6-layer scroll
              buildSection.style.minHeight = "280vh";

              layerEls.forEach((el, i) => {
                if (!el) return;
                gsap.set(el, { autoAlpha: 0, y: 65 + i * 15, scale: 0.78, rotation: i % 2 === 0 ? -10 : 10, filter: "blur(3px)" });
              });

              const emitProgress = (p: number) => {
                window.dispatchEvent(new CustomEvent("laam:build-progress", { detail: p }));
                const stepIdx = Math.min(tools.steps.length - 1, Math.floor(p * tools.steps.length));
                tools.setStep(stepIdx);
              };

              const tl = gsap.timeline({
                defaults: { ease: "none" },
                scrollTrigger: {
                  trigger: buildSection,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.6,
                  invalidateOnRefresh: true,
                  onUpdate: (self) => emitProgress(self.progress),
                },
              });

              if (tools.bar) {
                tl.fromTo(tools.bar, { scaleX: 0.02 }, { scaleX: 1, duration: 1 }, 0);
              }

              const STEP = 1 / LAYER_IDS.length;
              layerEls.forEach((el, i) => {
                if (!el) return;
                const start = i * STEP;
                const landRot = i % 3 === 0 ? -1.5 : i % 3 === 1 ? 1 : 0;

                tl.fromTo(
                  el,
                  { autoAlpha: 0, y: 65 + i * 15, scale: 0.78, rotation: i % 2 === 0 ? -10 : 10, filter: "blur(3px)" },
                  { autoAlpha: 1, y: 0, scale: 1, rotation: landRot, filter: "blur(0px)", ease: "back.out(1.5)", duration: STEP * 0.5 },
                  start,
                );
                tl.to(el, { scaleY: 0.93, scaleX: 1.05, duration: STEP * 0.07, ease: "power2.out" }, start + STEP * 0.44);
                tl.to(el, { scaleY: 1, scaleX: 1, duration: STEP * 0.1, ease: "elastic.out(1.1,0.5)" }, start + STEP * 0.51);

                tl.call(() => {
                  if (!tools.particles.length) return;
                  gsap.fromTo(tools.particles,
                    { autoAlpha: 1, x: 0, y: 0, scale: 0.4, rotate: 0 },
                    { x: () => gsap.utils.random(-140,140), y: () => gsap.utils.random(-120,40),
                      scale: () => gsap.utils.random(0.5,1.3), rotate: () => gsap.utils.random(-90,90),
                      autoAlpha: 0, duration: 0.75, ease: "power2.out",
                      stagger: { each: 0.01, from: "random" }, overwrite: true },
                  );
                }, undefined, start + STEP * 0.46);
              });

              if (tools.ready) {
                gsap.set(tools.ready, { autoAlpha: 0, scale: 0.72, rotation: -15 });
                tl.to(tools.ready, { autoAlpha: 1, scale: 1, rotation: 0, ease: "back.out(2.2)", duration: STEP * 0.3 }, STEP * 5.6);
              }

              const stage = q("[data-laam-build-stage]", buildSection);
              if (stage) {
                tl.to(stage, { filter: "drop-shadow(0 24px 48px rgba(216,192,160,0.35))", duration: STEP * 0.4 }, STEP * 5.5);
              }
            }
          }

          // 2. Horizontal Photo Gallery — CSS sticky, no GSAP pin = no blank spacer
          const gallery = q("[data-laam-gallery]");
          if (gallery) {
            const pin = q("[data-laam-gallery-pin]", gallery);
            const track = q("[data-laam-gallery-track]", gallery);
            if (pin && track) {
              // CSS sticky — the inner div sticks while section scrolls
              pin.style.position = "sticky";
              pin.style.top = "0px";

              const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 64);
              const setH = () => { gallery.style.minHeight = `${window.innerHeight + dist()}px`; };
              setH();

              const tl = gsap.timeline({
                defaults: { ease: "none" },
                scrollTrigger: {
                  trigger: gallery,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.85,
                  invalidateOnRefresh: true,
                  onRefresh: setH,
                },
              });
              tl.to(track, { x: () => (isRtl ? dist() : -dist()) }, 0);
              const giant = q("[data-laam-gallery-giant]", gallery);
              if (giant) tl.to(giant, { xPercent: isRtl ? 35 : -35 }, 0);

              qa("[data-laam-gallery-card]", track).forEach((card, index) => {
                const img = q("img", card);
                const startTilt = index % 2 === 0 ? 4 : -4;
                gsap.fromTo(
                  card,
                  { rotation: startTilt, scale: 0.9 },
                  {
                    rotation: index % 2 === 0 ? -1.5 : 1.5,
                    scale: 1,
                    ease: "none",
                    scrollTrigger: {
                      trigger: card,
                      containerAnimation: tl,
                      start: "left right",
                      end: "center center",
                      scrub: true,
                    },
                  },
                );
                if (img) {
                  gsap.fromTo(
                    img,
                    { xPercent: -6 },
                    {
                      xPercent: 6,
                      ease: "none",
                      scrollTrigger: {
                        trigger: card,
                        containerAnimation: tl,
                        start: "left right",
                        end: "right left",
                        scrub: true,
                      },
                    },
                  );
                }
              });
            }
          }

          // 3. Pinned Duo Split Wipe (Bar Topas Amigos signature)
          const duo = q("[data-laam-duo]");
          if (duo) {
            const duoPin = q("[data-laam-duo-pin]", duo);
            const revealLayer = q("[data-laam-duo-reveal]", duo);
            const divider = q("[data-laam-duo-divider]", duo);
            if (duoPin && revealLayer && divider) {
              gsap.set(revealLayer, { clipPath: "inset(0% 100% 0% 0%)" });
              gsap.set(divider, { left: "0%" });
              const tl = gsap.timeline({
                defaults: { ease: "none" },
                scrollTrigger: {
                  trigger: duo,
                  start: "top 14%",
                  end: "+=110%",
                  pin: duoPin,
                  anticipatePin: 1,
                  scrub: 0.65,
                },
              });
              tl.to(revealLayer, { clipPath: "inset(0% 0% 0% 0%)" }, 0);
              tl.to(divider, { left: "100%" }, 0);
            }
          }
        });

        /* ---------------------------- mobile fallbacks ---------------------------- */
        mm.add("(max-width: 1023px)", () => {
          if (buildSection) {
            const innerMob = q("[data-laam-build-inner]", buildSection);
            if (innerMob) {
              innerMob.style.position = "sticky";
              innerMob.style.top = "0px";
              buildSection.style.minHeight = "220vh";
            }

            const LAYER_IDS_MOB = ["khubz", "chicken", "sauce", "pickles", "fries", "wrap"] as const;
            const layerElsMob = LAYER_IDS_MOB.map((id) =>
              buildSection.querySelector<HTMLElement>(`[data-shawarma-layer="${id}"]`),
            );
            const tools = buildTools(buildSection);
            tools.setStep(0);

            layerElsMob.forEach((el, i) => {
              if (!el) return;
              gsap.set(el, { autoAlpha: 0, y: 55 + i * 10, scale: 0.78, rotation: i % 2 === 0 ? -8 : 8 });
            });

            const STEP_MOB = 1 / LAYER_IDS_MOB.length;
            const mobTl = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: buildSection,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.7,
                onUpdate: (self) => {
                  const p = self.progress;
                  window.dispatchEvent(new CustomEvent("laam:build-progress", { detail: p }));
                  const stepIdx = Math.min(tools.steps.length - 1, Math.floor(p * tools.steps.length));
                  tools.setStep(stepIdx);
                  if (tools.bar) tools.bar.style.transform = `scaleX(${Math.max(0.02, p)})`;
                },
              },
            });

            layerElsMob.forEach((el, i) => {
              if (!el) return;
              const start = i * STEP_MOB;
              const landRot = i % 3 === 0 ? -1.5 : i % 3 === 1 ? 1 : 0;
              mobTl.fromTo(
                el,
                { autoAlpha: 0, y: 55 + i * 10, scale: 0.78, rotation: i % 2 === 0 ? -8 : 8 },
                { autoAlpha: 1, y: 0, scale: 1, rotation: landRot, ease: "back.out(1.6)", duration: STEP_MOB * 0.6 },
                start,
              );
            });

            if (tools.ready) {
              gsap.set(tools.ready, { autoAlpha: 0, scale: 0.72 });
              mobTl.to(tools.ready, { autoAlpha: 1, scale: 1, ease: "back.out(2)", duration: STEP_MOB * 0.3 }, STEP_MOB * 5.6);
            }
          }

          const duo = q("[data-laam-duo]");
          if (duo) {
            const revealLayer = q("[data-laam-duo-reveal]", duo);
            const divider = q("[data-laam-duo-divider]", duo);
            if (revealLayer && divider) {
              gsap.fromTo(
                revealLayer,
                { clipPath: "inset(0% 50% 0% 0%)" },
                {
                  clipPath: "inset(0% 0% 0% 0%)",
                  duration: 1.2,
                  ease: "expo.inOut",
                  scrollTrigger: { trigger: duo, start: "top 75%", once: true },
                },
              );
              gsap.fromTo(
                divider,
                { left: "50%" },
                {
                  left: "100%",
                  duration: 1.2,
                  ease: "expo.inOut",
                  scrollTrigger: { trigger: duo, start: "top 75%", once: true },
                },
              );
            }
          }
        });

        /* -------------------------- giant footer YALLA! --------------------------- */
        const endBig = document.querySelector<HTMLElement>("[data-laam-end-big]");
        if (endBig && !isRtl) {
          try {
            const split = SplitText.create(endBig, {
              type: "lines,chars",
              mask: "lines",
              linesClass: "ed-line",
              charsClass: "ed-char",
              autoSplit: true,
              onSplit: (self) => {
                const inst = self as unknown as SplitTextInstance;
                return gsap.from(inst.chars, {
                  yPercent: 110,
                  rotation: () => gsap.utils.random(-14, 14),
                  duration: 1.05,
                  ease: "back.out(1.6)",
                  stagger: 0.06,
                  scrollTrigger: { trigger: endBig, start: "top 88%", once: true },
                  onComplete: () => revealMasks(inst),
                });
              },
            }) as unknown as SplitTextInstance;
            splits.push(split);
            attachJelly(endBig, ".ed-char", "#D8C0A0");
          } catch {}
        }

        /* ------------------------------ magnetic UI ------------------------------- */
        if (window.matchMedia("(pointer: fine)").matches) {
          document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
            const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
            const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
            el.addEventListener(
              "pointermove",
              (event) => {
                const rect = el.getBoundingClientRect();
                xTo((event.clientX - rect.left - rect.width / 2) * 0.18);
                yTo((event.clientY - rect.top - rect.height / 2) * 0.24);
              },
              { signal: motionController.signal },
            );
            el.addEventListener(
              "pointerleave",
              () => {
                gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
              },
              { signal: motionController.signal },
            );
          });
        }
      }, scope);

      const refresh = () => {
        if (!scope.isConnected) return;
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      };
      document.fonts?.ready.then(refresh).catch(() => {});
      window.addEventListener("load", refresh, { signal: motionController.signal });

      dispose = () => {
        cancelIntroWait();
        motionController.abort();
        if (marqueeTicker) gsap.ticker.remove(marqueeTicker);
        marqueeTweens.forEach((t) => t.kill());
        marqueeTrigger?.kill();
        root.classList.remove("laam-marquee-gsap");
        unsubscribeLenis();
        mm?.revert();
        ctx.revert();
        splits.forEach((s) => {
          try {
            s.revert();
          } catch {}
        });
      };

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    })();

    return () => {
      cancelled = true;
      dispose();
    };
  }, []);

  return null;
}
