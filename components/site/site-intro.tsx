"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ShawarmaStack } from "@/components/site/shawarma-assembly";

const INTRO_KEY = "laam_intro_v1";
const PANEL_COUNT = 5;
const STEP_GAP = 0.18;
const STEP_START = 0.14;

export function SiteIntro({
  steps,
  readyLabel,
  skipLabel,
  tagline,
}: {
  steps: string[];
  readyLabel: string;
  skipLabel: string;
  tagline: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const isHome = /^\/(en|fr|ar)\/?$/.test(pathname ?? "");
  const stepsKey = steps.join("|");

  useEffect(() => {
    if (!isHome) return;
    const root = rootRef.current;
    if (!root) return;

    const hide = () => {
      root.style.display = "none";
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const skipParam = new URLSearchParams(window.location.search).has("nointro");
    const gated = document.documentElement.hasAttribute("data-intro-skip");
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {}
    if (reduce || skipParam || seen || gated) {
      hide();
      return;
    }

    const html = document.documentElement;
    const isRtl = getComputedStyle(html).direction === "rtl";
    const scrollbar = window.innerWidth - html.clientWidth;
    html.classList.add("intro-lock");
    html.style.setProperty("--intro-sbw", `${scrollbar}px`);
    html.dataset.intro = "active";

    let finished = false;
    let timeline: { kill: () => void } | null = null;
    let safety = 0;

    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(safety);
      timeline?.kill();
      hide();
      html.classList.remove("intro-lock");
      html.style.removeProperty("--intro-sbw");
      html.setAttribute("data-intro-skip", "");
      delete html.dataset.intro;
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
      window.dispatchEvent(new CustomEvent("sba:intro-done"));
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
    };
    const skipButton = root.querySelector<HTMLButtonElement>("[data-intro-skip]");
    skipButton?.addEventListener("click", finish);
    window.addEventListener("keydown", onKey);
    safety = window.setTimeout(finish, 6500);

    (async () => {
      const { gsap } = await import("gsap");
      if (finished) return;

      const mark = root.querySelector<HTMLElement>("[data-intro-mark]");
      const wordmark = root.querySelector<HTMLElement>("[data-intro-wordmark]");
      const tagline = root.querySelector<HTMLElement>("[data-intro-tagline]");
      const content = root.querySelector<HTMLElement>("[data-intro-content]");
      const bar = root.querySelector<HTMLElement>("[data-intro-bar]");
      const stage = root.querySelector<HTMLElement>("[data-intro-stage]");
      const label = root.querySelector<HTMLElement>("[data-intro-label]");
      const dots = Array.from(root.querySelectorAll<HTMLElement>("[data-intro-dot]"));
      const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-intro-panel]"));
      const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-shawarma-layer]"));
      const particles = Array.from(root.querySelectorAll<HTMLElement>("[data-shawarma-particle]"));
      if (!panels.length) {
        finish();
        return;
      }

      const setLabel = (index: number) => {
        if (!label) return;
        label.textContent = index < 0 ? readyLabel : steps[index] ?? readyLabel;
        gsap.fromTo(
          label,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.28, ease: "power2.out", overwrite: true },
        );
      };
      const setDot = (index: number) => {
        dots.forEach((dot, i) => dot.classList.toggle("is-active", i === Math.min(index, dots.length - 1)));
      };
      const burst = () => {
        if (!particles.length) return;
        gsap.fromTo(
          particles,
          { autoAlpha: 1, x: 0, y: 0, scale: 0.35, rotate: 0 },
          {
            x: () => gsap.utils.random(-150, 150),
            y: () => gsap.utils.random(-140, 40),
            scale: () => gsap.utils.random(0.45, 1.15),
            rotate: () => gsap.utils.random(-90, 90),
            autoAlpha: 0,
            duration: 0.9,
            ease: "power2.out",
            stagger: { each: 0.012, from: "random" },
            overwrite: true,
          },
        );
      };

      if (layers.length) {
        gsap.set(layers, {
          y: -360,
          x: (index: number) => [-46, 30, -24, 38, -32, 42][index] ?? 0,
          opacity: 0,
          scale: 0.86,
          rotation: (index: number) => [-9, 8, -10, 7, -11, 9][index] ?? 0,
          transformOrigin: "50% 72%",
        });
      }
      if (particles.length) gsap.set(particles, { autoAlpha: 0 });
      if (wordmark) gsap.set(wordmark, { autoAlpha: 0, y: 14 });
      if (mark) gsap.set(mark, { opacity: 0, scale: 0.4, rotation: -120 });
      if (bar) gsap.set(bar, { scaleX: 0, transformOrigin: isRtl ? "right center" : "left center" });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });
      if (mark) tl.to(mark, { opacity: 1, scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2)" }, 0.05);
      if (wordmark) tl.to(wordmark, { autoAlpha: 1, y: 0, duration: 0.55 }, 0.18);
      if (tagline) tl.to(tagline, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.4);
      if (bar) tl.to(bar, { scaleX: 1, duration: 1.45, ease: "power1.inOut" }, 0.14);

      layers.forEach((layer, index) => {
        const at = STEP_START + index * STEP_GAP;
        const isWrap = index === layers.length - 1;
        tl.call(() => setLabel(index), undefined, at + 0.02);
        tl.call(() => setDot(index), undefined, at + 0.02);
        if (isWrap && index > 0) {
          tl.to(
            layers.slice(0, index),
            { opacity: 0, scale: 0.86, y: 28, duration: 0.3, ease: "power2.in", stagger: 0.015 },
            at - 0.04,
          );
        }
        tl.to(layer, { y: 0, x: 0, opacity: 1, scale: 1, duration: 0.34, ease: "power2.in" }, at);
        tl.to(layer, { rotation: 0, duration: 0.45, ease: "back.out(2.2)" }, at + 0.24);
        tl.to(layer, { scaleY: 1.1, scaleX: 0.92, duration: 0.08, ease: "power2.out" }, at + 0.33)
          .to(layer, { scaleY: 1, scaleX: 1, duration: 0.22, ease: "back.out(2.4)" }, at + 0.41);
        const pieces = Array.from(layer.querySelectorAll<HTMLElement>("[data-sh-piece]"));
        if (pieces.length) {
          tl.fromTo(
            pieces,
            { autoAlpha: 0, y: -30, scale: 0.6 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.045 },
            at + 0.08,
          );
        }
        if (stage) {
          tl.to(stage, { scaleY: 0.91, scaleX: 1.04, duration: 0.08, ease: "power2.in" }, at + 0.26)
            .to(stage, { scaleY: 1.02, scaleX: 0.99, duration: 0.1, ease: "power1.inOut" }, at + 0.34)
            .to(stage, { scaleY: 1, scaleX: 1, duration: 0.16, ease: "power2.out" }, at + 0.44);
        }
      });

      const endAt = STEP_START + Math.max(layers.length - 1, 0) * STEP_GAP + 0.58;
      tl.call(() => {
        setLabel(-1);
        setDot(dots.length - 1);
        burst();
      }, undefined, endAt);
      if (stage) {
        tl.to(stage, { scale: 1.04, duration: 0.16, ease: "power2.out" }, endAt)
          .to(stage, { scale: 1, duration: 0.28, ease: "back.out(2)" }, endAt + 0.16);
      }
      if (content) tl.to(content, { autoAlpha: 0, duration: 0.35, ease: "power2.in" }, endAt + 0.42);
      tl.to(panels, { autoAlpha: 0, duration: 0.55, stagger: 0.03, ease: "power1.inOut" }, endAt + 0.54);

      timeline = tl;
      safety = window.setTimeout(finish, 6500);
    })();

    return () => {
      window.clearTimeout(safety);
      skipButton?.removeEventListener("click", finish);
      window.removeEventListener("keydown", onKey);
      if (!finished) {
        timeline?.kill();
        finished = true;
        // Mark as seen so navigating away mid-intro never replays a stuck overlay on return
        try {
          sessionStorage.setItem(INTRO_KEY, "1");
        } catch {}
        html.classList.remove("intro-lock");
        html.style.removeProperty("--intro-sbw");
        delete html.dataset.intro;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHome, pathname, readyLabel, skipLabel, stepsKey]);

  if (!isHome) return null;

  return (
    <div ref={rootRef} className="site-intro">
      <div aria-hidden className="site-intro-panels">
        {Array.from({ length: PANEL_COUNT }, (_, index) => (
          <span key={index} data-intro-panel className="site-intro-panel" />
        ))}
      </div>

      <div data-intro-content className="site-intro-content">
        <div className="site-intro-brand">
          <span data-intro-mark className="site-intro-mark !bg-navy">
            <Image
              src="/brand/logo/laam-logo.jpg"
              alt="LAAM"
              width={112}
              height={112}
              priority
              className="h-full w-full scale-[1.28] object-cover object-center"
            />
          </span>
          <span data-intro-wordmark dir="ltr" className="site-intro-wordmark font-poster text-4xl font-extrabold uppercase tracking-[0.14em] text-laam-sand">
            LAAM
          </span>
        </div>
        <p data-intro-tagline className="site-intro-tagline">
          {tagline}
        </p>

        <div data-intro-stage className="site-intro-stage">
          <ShawarmaStack />
        </div>

        <p data-intro-label className="site-intro-label" aria-live="polite">
          {steps[0] ?? readyLabel}
        </p>

        <div className="site-intro-dots" aria-hidden>
          {steps.map((step, index) => (
            <span key={step} data-intro-dot className={index === 0 ? "site-intro-dot is-active" : "site-intro-dot"} />
          ))}
        </div>

        <div className="site-intro-progress" aria-hidden>
          <span data-intro-bar className="site-intro-bar" />
        </div>
      </div>

      <button type="button" data-intro-skip className="site-intro-skip">
        {skipLabel}
      </button>
    </div>
  );
}
