"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { CART_EVENT, cartCount, readCart } from "@/lib/cart-client";
import type { Dictionary, Locale } from "@/lib/i18n";

const NAV_COPY: Record<Locale, { story: string; build: string; menu: string; visit: string }> = {
  en: { story: "Story", build: "Build", menu: "Menu", visit: "Visit" },
  fr: { story: "Histoire", build: "Préparation", menu: "Menu", visit: "Visite" },
  ar: { story: "قصتنا", build: "التحضير", menu: "القائمة", visit: "زورنا" },
};

export function SiteHeader({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
  customerName?: string | null;
}) {
  const [count, setCount] = useState(0);
  const copy = NAV_COPY[locale] ?? NAV_COPY.en;

  useEffect(() => {
    const update = () => setCount(cartCount(readCart()));
    update();
    window.addEventListener(CART_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(CART_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  const navItems = [
    { href: `/${locale}#story`, label: copy.story },
    { href: `/${locale}#build`, label: copy.build },
    { href: `/${locale}/menu`, label: copy.menu },
    { href: `/${locale}#visit`, label: copy.visit },
  ];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-3">
        {/* Left — tilted oval LAAM brand mark */}
        <Link
          href={`/${locale}`}
          data-magnetic=""
          data-cursor-label="Salam!"
          aria-label="LAAM Shawarma & Falafel Home"
          className="topbar-logo-oval pointer-events-auto inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-laam-sand/85 bg-laam-cream px-2.5 py-1 shadow-[0_12px_28px_-14px_rgba(8,12,24,0.65)] sm:px-3.5 sm:py-1.5"
        >
          <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-navy sm:h-9 sm:w-9">
            <Image
              src="/brand/logo/laam-logo.jpg"
              alt=""
              width={72}
              height={72}
              priority
              className="h-full w-full scale-[1.28] object-cover object-center"
            />
          </span>
          <span className="hidden pr-1 leading-none sm:block">
            <span className="block whitespace-nowrap font-poster text-[19px] font-extrabold uppercase tracking-[0.06em] text-navy">
              LAAM
            </span>
            <span className="block whitespace-nowrap text-[7.5px] font-bold uppercase tracking-[0.22em] text-navy/70">
              Shawarma &amp; Falafel
            </span>
          </span>
        </Link>

        {/* Center — clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="pointer-events-auto hidden items-center gap-7 rounded-full border border-laam-sand/30 bg-navy/85 px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-laam-cream shadow-[0_12px_28px_-14px_rgba(8,12,24,0.75)] backdrop-blur-md md:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 whitespace-nowrap underline-offset-4 transition hover:text-laam-sand hover:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right — cart bag (only when non-empty) + primary Order button */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          {count > 0 ? (
            <Link
              data-cart-target
              href={`/${locale}/order`}
              data-magnetic=""
              data-cursor-label="Bag"
              aria-label={dict.order.cartTitle}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-laam-sand/70 bg-navy text-laam-cream shadow-[0_12px_28px_-14px_rgba(8,12,24,0.7)] transition hover:bg-navy-light"
            >
              <ShoppingBag className="h-4 w-4" />
              <span
                key={count}
                className="animate-pop absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-laam-sand px-1 text-[10px] font-extrabold text-navy-deep tabular-nums"
              >
                {count}
              </span>
            </Link>
          ) : null}

          <Link
            href={`/${locale}/order`}
            data-magnetic=""
            data-cursor-label="Yalla!"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-laam-sand/85 bg-laam-cream px-4 font-poster text-[15px] font-extrabold uppercase tracking-[0.06em] text-navy shadow-[0_12px_28px_-14px_rgba(8,12,24,0.65)] transition hover:bg-laam-sand sm:px-5 sm:text-[16px]"
          >
            <span>{dict.nav.orderNow}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  );
}
