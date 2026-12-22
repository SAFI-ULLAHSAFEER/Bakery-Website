"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type TiltState = {
  el: HTMLElement;
  max: number;
  rx: number;
  ry: number;
  trx: number;
  tryy: number;
  active: boolean;
  dirty: boolean;
};

type FloatState = {
  el: HTMLElement;
  depth: number;
  rot: number;
  parallax: number;
  out: number;
  appliedY: number;
  lastStr: string;
};

/**
 * Site-wide 3D motion controller (vanilla, rAF-driven, no GSAP/Three):
 *  - [data-depth="px"] (+ data-depth-rot="deg"): pointer parallax in 3D
 *  - [data-parallax="px"]: scroll parallax
 *  - [data-scroll-out="k"]: scroll exit drift (hero layers)
 *  - [data-tilt3d="deg"]: pointer-tilted 3D cards with glare vars (--mx/--my)
 *  - [data-magnet="px"]: magnetic hover on CTA buttons
 *  - fixed scroll progress bar
 */
export function SiteMotion3D() {
  const pathname = usePathname();
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let vh = window.innerHeight;
    let scrolled = window.scrollY;
    let rafId = 0;

    const updateProgress = () => {
      if (!bar) return;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      bar.style.transform = `scaleX(${clamp(window.scrollY / max, 0, 1).toFixed(4)})`;
    };

    const floats: FloatState[] = Array.from(
      document.querySelectorAll<HTMLElement>("[data-depth]:not([data-ingredient]), [data-parallax], [data-scroll-out]"),
    ).map((el) => ({
      el,
      depth: parseFloat(el.dataset.depth ?? "0") || 0,
      rot: parseFloat(el.dataset.depthRot ?? "0") || 0,
      parallax: parseFloat(el.dataset.parallax ?? "0") || 0,
      out: parseFloat(el.dataset.scrollOut ?? "0") || 0,
      appliedY: 0,
      lastStr: "",
    }));

    const tilts: TiltState[] = finePointer
      ? Array.from(document.querySelectorAll<HTMLElement>("[data-tilt3d]")).map((el) => ({
          el,
          max: parseFloat(el.dataset.tilt3d ?? "8") || 8,
          rx: 0,
          ry: 0,
          trx: 0,
          tryy: 0,
          active: false,
          dirty: false,
        }))
      : [];

    let px = 0;
    let py = 0;
    let cx = 0;
    let cy = 0;

    const applyFloat = (f: FloatState) => {
      let tx = 0;
      let ty = 0;

      if (f.depth) {
        tx += cx * f.depth;
        ty += cy * f.depth;
      }

      if (f.parallax) {
        const rect = f.el.getBoundingClientRect();
        const mid = rect.top - f.appliedY + rect.height / 2;
        const p = clamp((mid - vh / 2) / vh, -1.2, 1.2);
        ty += -p * f.parallax;
      }

      if (f.out) ty += scrolled * f.out;

      let str = "";
      if (tx !== 0 || ty !== 0 || f.rot) {
        const perspective = f.rot ? "perspective(1100px) " : "";
        const rotate = f.rot
          ? ` rotateX(${(-cy * f.rot).toFixed(2)}deg) rotateY(${(cx * f.rot).toFixed(2)}deg)`
          : "";
        str = `${perspective}translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)${rotate}`;
      }

      if (str !== f.lastStr) {
        f.el.style.transform = str;
        f.lastStr = str;
        f.appliedY = ty;
      }
    };

    const tick = () => {
      rafId = 0;
      let keepGoing = false;

      if (finePointer) {
        cx += (px - cx) * 0.12;
        cy += (py - cy) * 0.12;
        if (Math.abs(px - cx) > 0.001 || Math.abs(py - cy) > 0.001) {
          keepGoing = true;
        } else {
          cx = px;
          cy = py;
        }
      }

      for (const f of floats) applyFloat(f);

      for (const t of tilts) {
        t.rx += (t.trx - t.rx) * 0.16;
        t.ry += (t.tryy - t.ry) * 0.16;
        const settled = !t.active && Math.abs(t.rx) < 0.03 && Math.abs(t.ry) < 0.03;

        if (settled) {
          if (t.dirty) {
            t.el.style.transform = "";
            t.el.style.removeProperty("--mx");
            t.el.style.removeProperty("--my");
            t.el.classList.remove("is-tilting");
            t.rx = 0;
            t.ry = 0;
            t.dirty = false;
          }
          continue;
        }

        t.dirty = true;
        keepGoing = true;
        t.el.style.transform = `perspective(1000px) rotateX(${t.rx.toFixed(2)}deg) rotateY(${t.ry.toFixed(2)}deg) translateZ(0)`;
      }

      if (keepGoing) rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    /* ── Pointer depth ── */
    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer) return;
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      px = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      py = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
      kick();
    };
    const onPointerReset = () => {
      px = 0;
      py = 0;
      kick();
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerReset);

    /* ── Scroll ── */
    const onScroll = () => {
      scrolled = window.scrollY;
      updateProgress();
      kick();
    };
    const onResize = () => {
      vh = window.innerHeight;
      updateProgress();
      kick();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("load", updateProgress);

    /* ── Tilt cards ── */
    const cleanups: Array<() => void> = [];

    for (const t of tilts) {
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        const rect = t.el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const fx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        const fy = clamp((e.clientY - rect.top) / rect.height, 0, 1);
        t.el.classList.add("is-tilting");
        t.el.style.setProperty("--mx", `${(fx * 100).toFixed(1)}%`);
        t.el.style.setProperty("--my", `${(fy * 100).toFixed(1)}%`);
        t.trx = (0.5 - fy) * 2 * t.max;
        t.tryy = (fx - 0.5) * 2 * t.max;
        t.active = true;
        kick();
      };
      const onLeave = () => {
        t.active = false;
        t.trx = 0;
        t.tryy = 0;
        kick();
      };
      t.el.addEventListener("pointermove", onMove);
      t.el.addEventListener("pointerleave", onLeave);
      t.el.addEventListener("pointercancel", onLeave);
      cleanups.push(() => {
        t.el.removeEventListener("pointermove", onMove);
        t.el.removeEventListener("pointerleave", onLeave);
        t.el.removeEventListener("pointercancel", onLeave);
        t.el.style.transform = "";
        t.el.style.removeProperty("--mx");
        t.el.style.removeProperty("--my");
        t.el.classList.remove("is-tilting");
      });
    }

    /* ── Magnetic CTAs ── */
    if (finePointer) {
      const magnets = Array.from(document.querySelectorAll<HTMLElement>("[data-magnet]"));
      for (const m of magnets) {
        const strength = parseFloat(m.dataset.magnet ?? "7") || 7;
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
          const rect = m.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = clamp((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2), -1, 1);
          const ny = clamp((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2), -1, 1);
          m.style.transition = "translate 120ms ease-out";
          m.style.translate = `${(nx * strength).toFixed(1)}px ${(ny * strength).toFixed(1)}px`;
        };
        const onLeave = () => {
          m.style.transition = "translate 420ms cubic-bezier(0.22, 1, 0.36, 1)";
          m.style.translate = "0px 0px";
          window.setTimeout(() => {
            if (m.matches(":hover")) return;
            m.style.transition = "";
            m.style.translate = "";
          }, 440);
        };
        m.addEventListener("pointermove", onMove);
        m.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          m.removeEventListener("pointermove", onMove);
          m.removeEventListener("pointerleave", onLeave);
          m.style.transition = "";
          m.style.translate = "";
        });
      }
    }

    updateProgress();
    kick();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerReset);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", updateProgress);
      for (const f of floats) f.el.style.transform = "";
      for (const fn of cleanups) fn();
    };
  }, [pathname]);

  return (
    <div aria-hidden className="scroll-progress-3d">
      <span ref={barRef} />
    </div>
  );
}
