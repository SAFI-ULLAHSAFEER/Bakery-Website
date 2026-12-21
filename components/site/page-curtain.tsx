"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function PageCurtain() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const lastPath = useRef(pathname);
  const runId = useRef(0);
  const tlRef = useRef<{ kill: () => void } | null>(null);

  const hideRoot = () => {
    const root = rootRef.current;
    if (!root) return;
    root.style.display = "none";
    root.style.pointerEvents = "none";
  };

  useIsomorphicLayoutEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.documentElement.dataset.intro === "active") return;

    const root = rootRef.current;
    if (!root) return;

    const id = ++runId.current;
    tlRef.current?.kill();
    root.style.display = "grid";
    root.style.pointerEvents = "auto";

    const timer = window.setTimeout(() => {
      if (runId.current === id) hideRoot();
    }, 2600);

    const done = () => {
      window.clearTimeout(timer);
      if (runId.current === id) hideRoot();
    };

    (async () => {
      const { gsap } = await import("gsap");
      if (runId.current !== id) return;

      gsap.set(root, { yPercent: 0 });
      const tl = gsap.timeline({ onComplete: done });
      const inner = innerRef.current;
      if (inner) {
        tl.fromTo(inner, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" });
      }
      tl.to({}, { duration: 0.18 });
      tl.to(root, { yPercent: -100, duration: 0.85, ease: "power4.inOut" });
      tl.set(root, { yPercent: 0 });
      tlRef.current = tl;
    })();

    return () => {
      window.clearTimeout(timer);
    };
  }, [pathname]);

  useEffect(
    () => () => {
      tlRef.current?.kill();
    },
    [],
  );

  return (
    <div ref={rootRef} aria-hidden className="page-curtain">
      <div aria-hidden className="bg-arches absolute inset-0 opacity-80" />
      <div ref={innerRef} className="page-curtain-inner">
        <span className="page-curtain-mark">
          <Image
            src="/brand/logo/laam-logo.jpg"
            alt="LAAM"
            width={160}
            height={160}
            className="h-full w-full scale-[1.28] object-cover object-center"
          />
        </span>
        <p className="page-curtain-name">LAAM</p>
        <span className="page-curtain-line" />
      </div>
    </div>
  );
}
