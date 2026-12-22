"use client";

import Image from "next/image";
import { useRef } from "react";

/** Circular LAAM emblem on the hero — tap for a full 360° spin. */
export function HeroMedallion() {
  const ref = useRef<HTMLButtonElement>(null);

  const spin = () => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    el.animate(
      [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
      { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={spin}
      aria-label="Spin the LAAM emblem"
      className="hero-medallion group relative -mt-[clamp(3.5rem,13vw,12.4rem)] flex h-[clamp(11rem,24vw,20rem)] w-[clamp(11rem,24vw,20rem)] cursor-pointer items-center justify-center overflow-hidden rounded-full border-4 border-laam-sand bg-navy shadow-[0_36px_80px_-24px_rgba(6,10,22,0.9)] transition-[box-shadow,border-color] duration-300 hover:border-laam-cream hover:shadow-[0_38px_90px_-20px_rgba(216,192,160,0.35)]"
    >
      <Image
        src="/brand/logo/laam-logo.jpg"
        alt="LAAM Shawarma & Falafel"
        width={480}
        height={480}
        priority
        className="h-full w-full scale-[1.12] object-cover object-center transition-transform duration-500 group-hover:scale-[1.18]"
      />
    </button>
  );
}
