"use client";

import { useEffect, useState } from "react";

export function SceneRail({ labels }: { labels: string[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
      if (!sections.length) return;
      const line = window.innerHeight * 0.45;
      let next = 0;
      sections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= line) next = index;
      });
      setActive((current) => (current === next ? current : next));
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const go = (index: number) => {
    if (index === 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const section = document.querySelectorAll<HTMLElement>("[data-scene]")[index];
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav
      aria-label="Section navigation"
      className="pointer-events-none fixed end-6 top-1/2 z-40 hidden -translate-y-1/2 xl:block"
    >
      <ol className="pointer-events-auto flex flex-col items-end gap-0.5">
        {labels.map((label, index) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => go(index)}
              aria-current={active === index ? "true" : undefined}
              aria-label={label}
              className={`group flex items-center justify-end gap-3 rounded-full py-1.5 ps-4 text-[9px] font-semibold uppercase tracking-[0.22em] transition-colors duration-300 ${
                active === index ? "text-gold-dark" : "text-ink/35 hover:text-ink/70"
              }`}
            >
              <span
                className={`overflow-hidden whitespace-nowrap text-end transition-all duration-500 ${
                  active === index ? "max-w-[9rem] opacity-100" : "max-w-0 opacity-0 group-hover:max-w-[9rem] group-hover:opacity-100"
                }`}
              >
                {label}
              </span>
              <span
                className={`h-px shrink-0 transition-all duration-500 ${
                  active === index ? "w-7 bg-gold" : "w-4 bg-current"
                }`}
              />
              <span className="w-5 text-end tabular-nums">0{index + 1}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
