"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onLenis } from "@/lib/lenis-store";

type SplitTextInstance = {
  chars: HTMLElement[];
  lines: HTMLElement[];
  masks?: HTMLElement[];
  revert: () => void;
};

function splitWords(el: HTMLElement): HTMLElement[] {
  const existing = el.querySelectorAll<HTMLElement>(".ed-word-inner");
  if (existing.length) return Array.from(existing);
  if (el.querySelector("a, img, svg")) return [];

  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  if (!text) return [];

  const words = text.split(" ");
  el.setAttribute("aria-label", text);
  el.textContent = "";

  const inners: HTMLElement[] = [];
  words.forEach((word, index) => {
    const mask = document.createElement("span");
    mask.className = "ed-word";
    const inner = document.createElement("span");
    inner.className = "ed-word-inner";
    inner.textContent = word;
    mask.appendChild(inner);
    el.appendChild(mask);
    if (index < words.length - 1) el.appendChild(document.createTextNode(" "));
    inners.push(inner);
  });
  return inners;
}

function revealMasks(instance: SplitTextInstance) {
  (instance.masks ?? []).forEach((mask) => {
    mask.style.overflow = "visible";
  });
  instance.lines.forEach((line) => {
    line.style.overflow = "visible";
  });
}

export function EditorialMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let dispose = () => {};
    const root = document.documentElement;

    (async () => {
      let gsap: typeof import("gsap").gsap;
      let ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
      let SplitText: typeof import("gsap/SplitText").SplitText;
      try {
        const [gsapMod, stMod, splitMod] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("gsap/SplitText"),
        ]);
        gsap = gsapMod.gsap;
        ScrollTrigger = stMod.ScrollTrigger;
        SplitText = splitMod.SplitText;
      } catch {
        return;
      }
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger, SplitText);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const unsubscribeLenis = onLenis((lenis) => {
        if (lenis) lenis.on("scroll", ScrollTrigger.update);
      });
      const motionController = new AbortController();
      const jellyController = new AbortController();
      const isRtl = document.documentElement.dir === "rtl";
      const splits: SplitTextInstance[] = [];
      const wipePanels: HTMLElement[] = [];

      const headingWords = new Map<HTMLElement, HTMLElement[]>();
      const jellyTargets: { el: HTMLElement; selector: string }[] = [];

      document.querySelectorAll<HTMLElement>("[data-ed-words]").forEach((heading) => {
        if (isRtl) {
          const words = splitWords(heading);
          if (words.length) headingWords.set(heading, words);
          if (heading.hasAttribute("data-ed-jelly")) {
            jellyTargets.push({ el: heading, selector: ".ed-word-inner" });
          }
          heading.setAttribute("data-ed-ready", "");
          return;
        }

        try {
          const split = SplitText.create(heading, {
            type: "lines,chars",
            mask: "lines",
            linesClass: "ed-line",
            charsClass: "ed-char",
            autoSplit: true,
            onSplit: (self) => {
              const instance = self as unknown as SplitTextInstance;
              return gsap.from(instance.chars, {
                yPercent: 115,
                rotation: () => gsap.utils.random(-14, 14),
                duration: 1.1,
                ease: "back.out(1.4)",
                stagger: { each: 0.025, from: "start" },
                scrollTrigger: { trigger: heading, start: "top 85%", once: true },
                onComplete: () => revealMasks(instance),
              });
            },
          }) as unknown as SplitTextInstance;
          splits.push(split);
          if (heading.hasAttribute("data-ed-jelly")) {
            jellyTargets.push({ el: heading, selector: ".ed-char" });
          }
        } catch {
          // Leave the heading untouched if the split cannot be created.
        }
        heading.setAttribute("data-ed-ready", "");
      });

      if (jellyTargets.length && window.matchMedia("(pointer: fine)").matches) {
        jellyTargets.forEach(({ el, selector }) => {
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
                  y: "-0.22em",
                  scaleY: 1.12,
                  duration: 0.22,
                  yoyo: true,
                  repeat: 1,
                  ease: "power2.out",
                  transformOrigin: "50% 100%",
                  color: "#d8c0a0",
                  clearProps: "color",
                },
              );
            },
            { signal: jellyController.signal },
          );
        });
      }

      root.classList.add("ed-armed");

      const ctx = gsap.context(() => {
        headingWords.forEach((words, heading) => {
          gsap.fromTo(
            words,
            { yPercent: 112, rotate: 0, opacity: 0.001 },
            {
              yPercent: 0,
              rotate: 0,
              opacity: 1,
              duration: 1.05,
              ease: "expo.out",
              stagger: 0.055,
              scrollTrigger: { trigger: heading, start: "top 88%", once: true },
            },
          );
        });

        document.querySelectorAll<HTMLElement>("[data-ed-track]").forEach((label) => {
          gsap.fromTo(
            label,
            { letterSpacing: "0.42em", opacity: 0 },
            {
              letterSpacing: "0.24em",
              opacity: 1,
              duration: 1.1,
              ease: "power3.out",
              scrollTrigger: { trigger: label, start: "top 92%", once: true },
            },
          );
        });

        document.querySelectorAll<HTMLElement>("[data-ed-group]").forEach((group) => {
          const items = Array.from(group.querySelectorAll<HTMLElement>("[data-ed-item]"));
          if (!items.length) return;
          gsap.fromTo(
            items,
            { y: 42, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.95,
              ease: "back.out(1.5)",
              stagger: 0.1,
              clearProps: "transform",
              scrollTrigger: { trigger: group, start: "top 84%", once: true },
            },
          );
        });

        document.querySelectorAll<HTMLElement>("[data-ed-fade]").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 22, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            },
          );
        });

        document.querySelectorAll<HTMLElement>("[data-ed-scrub]").forEach((el) => {
          const words = splitWords(el);
          if (!words.length) return;
          gsap.fromTo(
            words,
            { opacity: 0.14 },
            {
              opacity: 1,
              stagger: 0.07,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 55%", scrub: true },
            },
          );
        });

        document.querySelectorAll<HTMLElement>("[data-ed-media]").forEach((frame) => {
          const img = frame.querySelector("img");
          const tl = gsap.timeline({
            defaults: { ease: "expo.out" },
            scrollTrigger: { trigger: frame, start: "top 88%", once: true },
          });
          tl.fromTo(
            frame,
            { clipPath: "inset(14% 12% 14% 12%)", y: 18 },
            { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.3, clearProps: "transform" },
            0,
          );
          if (img) tl.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 1.5 }, 0);
        });

        document.querySelectorAll<HTMLElement>("[data-ed-wipe]").forEach((frame) => {
          const panel = document.createElement("span");
          panel.className = "ed-wipe";
          panel.setAttribute("aria-hidden", "true");
          if (frame.dataset.edWipe) panel.style.background = frame.dataset.edWipe;
          if (getComputedStyle(frame).position === "static") frame.style.position = "relative";
          frame.appendChild(panel);
          wipePanels.push(panel);
          gsap.to(panel, {
            xPercent: 101,
            duration: 1.25,
            ease: "expo.inOut",
            scrollTrigger: { trigger: frame, start: "top 82%", once: true },
            onComplete: () => {
              panel.remove();
              const index = wipePanels.indexOf(panel);
              if (index >= 0) wipePanels.splice(index, 1);
            },
          });
        });

        document.querySelectorAll<HTMLElement>("[data-ed-parallax]").forEach((layer) => {
          const parsed = parseFloat(layer.dataset.edParallax ?? "");
          const amount = Number.isFinite(parsed) ? Math.min(24, Math.abs(parsed)) : 8;
          gsap.fromTo(
            layer,
            { yPercent: -amount, scale: 1.1 },
            {
              yPercent: amount,
              scale: 1.1,
              ease: "none",
              scrollTrigger: { trigger: layer, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });

      /* ---------------- scroll-velocity marquees (scroll-velocity style) ---------------- */
      const marqueeTweens: ReturnType<typeof gsap.to>[] = [];
      document.querySelectorAll<HTMLElement>(".marquee-track").forEach((track) => {
        const kids = Array.from(track.children).filter((child): child is HTMLElement => child instanceof HTMLElement);
        if (kids.length < 2) return;
        const width = kids[1].offsetLeft - kids[0].offsetLeft;
        if (!width) return;
        const reverse = Boolean(track.closest("[data-marquee-reverse]"));
        gsap.set(track, { x: reverse ? -width : 0 });
        marqueeTweens.push(
          gsap.to(track, {
            x: reverse ? 0 : -width,
            duration: width / 90,
            ease: "none",
            repeat: -1,
          }),
        );
      });

      let marqueeTicker: (() => void) | null = null;
      let marqueeTrigger: ReturnType<typeof ScrollTrigger.create> | null = null;
      if (marqueeTweens.length) {
        root.classList.add("marquee-gsap");
        let boost = 1;
        marqueeTrigger = ScrollTrigger.create({
          onUpdate: (self) => {
            boost = 1 + Math.min(5, Math.abs(self.getVelocity()) / 300);
          },
        });
        marqueeTicker = () => {
          boost += (1 - boost) * 0.05;
          marqueeTweens.forEach((tween) => tween.timeScale(boost));
        };
        gsap.ticker.add(marqueeTicker);
      }

      /* ------------------------------- magnetic UI ------------------------------- */
      if (window.matchMedia("(pointer: fine)").matches) {
        document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
          const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
          const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
          el.addEventListener(
            "pointermove",
            (event) => {
              const rect = el.getBoundingClientRect();
              xTo((event.clientX - rect.left - rect.width / 2) * 0.2);
              yTo((event.clientY - rect.top - rect.height / 2) * 0.26);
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

      const refresh = () => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      };
      document.fonts?.ready.then(refresh).catch(() => {});
      window.addEventListener("load", refresh, { signal: motionController.signal });
      const settle = window.setTimeout(refresh, 480);

      refresh();
      window.requestAnimationFrame(refresh);

      dispose = () => {
        window.clearTimeout(settle);
        motionController.abort();
        jellyController.abort();
        if (marqueeTicker) gsap.ticker.remove(marqueeTicker);
        marqueeTweens.forEach((tween) => tween.kill());
        marqueeTrigger?.kill();
        root.classList.remove("marquee-gsap");
        wipePanels.forEach((panel) => panel.remove());
        unsubscribeLenis();
        ctx.revert();
        splits.forEach((split) => {
          try {
            split.revert();
          } catch {}
        });
      };
    })();

    return () => {
      cancelled = true;
      dispose();
    };
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const off = () => root.classList.remove("ed-armed");
    reduced.addEventListener("change", off);
    return () => {
      reduced.removeEventListener("change", off);
      off();
    };
  }, []);

  return null;
}
