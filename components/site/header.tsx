"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X, ArrowUpRight, ShoppingBag } from "lucide-react";
import { CART_EVENT, cartCount, readCart } from "@/lib/cart-client";
import type { Dictionary, Locale } from "@/lib/i18n";

export function SiteHeader({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
  customerName?: string | null;
}) {
  const [count, setCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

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

  /* Close mobile menu on outside click */
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      const nav = document.getElementById("laam-mobile-menu");
      if (nav && !nav.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [menuOpen]);

  const navItems = [
    { href: `/${locale}/menu`, label: dict.nav.menu },
    { href: `#story`, label: locale === "fr" ? "Notre histoire" : locale === "ar" ? "قصتنا" : "Our Story" },
    { href: `#visit`, label: locale === "fr" ? "Nous trouver" : locale === "ar" ? "موقعنا" : "Find Us" },
  ];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-all duration-300 sm:px-6 sm:pt-4">
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-2">

        {/* ── Left: tilted oval logo badge ── */}
        <Link
          href={`/${locale}`}
          data-laam-logo-spin
          data-magnetic=""
          data-cursor-label="Salam!"
          aria-label="LAAM Shawarma & Falafel — Home"
          className="topbar-logo-oval pointer-events-auto inline-flex items-center gap-2 rounded-full border-2 border-laam-sand/85 bg-laam-cream px-2.5 py-1.5 shadow-[0_14px_30px_-14px_rgba(8,12,24,0.65)] transition hover:bg-laam-sand sm:px-3.5 sm:py-1.5"
          style={{ transform: "none" }}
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
            <span className="block font-poster text-[20px] font-extrabold uppercase tracking-[0.06em] text-navy">
              LAAM
            </span>
            <span className="block text-[7.5px] font-bold uppercase tracking-[0.22em] text-navy/70">
              Shawarma &amp; Falafel
            </span>
          </span>
        </Link>

        {/* ── Center: 3 nav links — desktop only (bar-topas style) ── */}
        <nav
          aria-label="Main"
          className="pointer-events-auto hidden items-center gap-1 rounded-full border border-laam-sand/40 bg-navy/85 px-2 py-1.5 backdrop-blur-md md:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-1.5 font-poster text-[13px] font-bold uppercase tracking-[0.08em] text-laam-cream/85 transition hover:bg-laam-sand/20 hover:text-laam-cream"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* ── Right: cart + order CTA + mobile hamburger ── */}
        <div className="pointer-events-auto flex items-center gap-2">
          {count > 0 && (
            <Link
              data-cart-target
              href={`/${locale}/order`}
              data-magnetic=""
              aria-label={dict.order.cartTitle}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-laam-sand/70 bg-navy text-laam-cream shadow-[0_12px_28px_-14px_rgba(8,12,24,0.7)] transition hover:bg-navy-light sm:h-11 sm:w-11"
            >
              <ShoppingBag className="h-4 w-4" />
              <span
                key={count}
                className="animate-pop absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-laam-sand px-1 text-[10px] font-extrabold text-navy-deep"
              >
                {count}
              </span>
            </Link>
          )}

          {/* Order CTA — always visible */}
          <Link
            href={`/${locale}/menu`}
            data-magnetic=""
            data-cursor-label="Yalla!"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-laam-sand/85 bg-laam-cream px-3.5 font-poster text-[15px] font-extrabold uppercase tracking-[0.06em] text-navy shadow-[0_14px_30px_-14px_rgba(8,12,24,0.65)] transition hover:bg-laam-sand sm:h-11 sm:px-5 sm:text-[16px]"
          >
            <span className="hidden sm:inline">{dict.nav.orderNow}</span>
            <span className="sm:hidden">{dict.nav.menu}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
          </Link>

          {/* Hamburger — mobile only */}
          <div id="laam-mobile-menu" className="relative md:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={dict.nav.menu}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-laam-sand/55 bg-navy/85 backdrop-blur-sm"
            >
              {menuOpen ? (
                <X className="h-4 w-4 text-laam-cream" aria-hidden />
              ) : (
                <span className="space-y-[5px]" aria-hidden>
                  <span className="block h-[2px] w-4 rounded bg-laam-cream/90" />
                  <span className="block h-[2px] w-4 rounded bg-laam-cream/90" />
                  <span className="block h-[2px] w-4 rounded bg-laam-cream/90" />
                </span>
              )}
            </button>

            {/* Mobile dropdown — only 3 links like bar-topas */}
            <div
              className={[
                "absolute end-0 top-12 z-50 w-56 origin-top-right overflow-hidden rounded-2xl border border-laam-sand/30 bg-navy/95 shadow-[0_28px_60px_-20px_rgba(4,8,18,0.9)] backdrop-blur-md transition duration-200",
                menuOpen
                  ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none -translate-y-2 scale-95 opacity-0",
              ].join(" ")}
            >
              <nav className="flex flex-col gap-0.5 p-2" aria-label={dict.nav.menu}>
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl px-4 py-3 font-poster text-[15px] font-bold uppercase tracking-[0.06em] text-laam-cream/85 transition hover:bg-laam-sand/15 hover:text-laam-cream"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="my-1 border-t border-laam-sand/20" />
                <Link
                  href={`/${locale}/order`}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-laam-cream px-4 py-3 font-poster text-[15px] font-extrabold uppercase tracking-[0.06em] text-navy transition hover:bg-laam-sand"
                >
                  {dict.nav.orderNow} ↗
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
