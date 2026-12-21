"use client";

import { useEffect, useRef } from "react";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    const root = document.documentElement;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    root.classList.add("has-cursor");

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let frame = 0;
    let live = false;
    let interactivityFrame = 0;

    const show = () => {
      if (live) return;
      live = true;
      root.classList.add("cursor-live");
    };
    const hide = () => {
      live = false;
      root.classList.remove("cursor-live");
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      mx = event.clientX;
      my = event.clientY;
      show();

      if (interactivityFrame) return;
      interactivityFrame = window.requestAnimationFrame(() => {
        interactivityFrame = 0;
        const target = event.target as Element | null;
        if (!(target instanceof Element)) return;
        if (target.closest("input, textarea, select, [contenteditable='true']")) {
          hide();
          return;
        }
        const labelHost = target.closest<HTMLElement>("[data-cursor-label], [data-cursor-text]");
        const interactive = target.closest("a, button, [role='button'], summary, label, [data-tilt]");
        if (labelHost) {
          label.textContent = labelHost.dataset.cursorLabel ?? labelHost.dataset.cursorText ?? "";
          root.classList.add("cursor-view");
          root.classList.remove("cursor-link");
        } else if (interactive) {
          label.textContent = "";
          root.classList.add("cursor-link");
          root.classList.remove("cursor-view");
        } else {
          label.textContent = "";
          root.classList.remove("cursor-link", "cursor-view");
        }
      });
    };

    const onDown = () => root.classList.add("cursor-down");
    const onUp = () => root.classList.remove("cursor-down");
    const onLeave = () => {
      hide();
      root.classList.remove("cursor-link", "cursor-view", "cursor-down");
    };
    const onDataChange = () => {
      if (!fine.matches || reduced.matches) {
        root.classList.remove("has-cursor", "cursor-live", "cursor-link", "cursor-view", "cursor-down");
        if (frame) window.cancelAnimationFrame(frame);
      }
    };

    const tick = () => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      frame = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    fine.addEventListener("change", onDataChange);
    reduced.addEventListener("change", onDataChange);
    frame = window.requestAnimationFrame(tick);

    return () => {
      root.classList.remove("has-cursor", "cursor-live", "cursor-link", "cursor-view", "cursor-down");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      fine.removeEventListener("change", onDataChange);
      reduced.removeEventListener("change", onDataChange);
      if (frame) window.cancelAnimationFrame(frame);
      if (interactivityFrame) window.cancelAnimationFrame(interactivityFrame);
    };
  }, []);

  return (
    <div aria-hidden className="cursor-layer">
      <div ref={ringRef} className="cursor-ring">
        <span ref={labelRef} className="cursor-ring-label" />
      </div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}
