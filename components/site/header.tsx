"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X, ArrowUpRight, ShoppingBag, PackageSearch } from "lucide-react";
import { CART_EVENT, cartCount, readCart } from "@/lib/cart-client";
import { readTrackedOrder, subscribeTrackedOrder, type TrackedOrder } from "@/lib/tracking-client";
import type { Dictionary, Locale } from "@/lib/i18n";
import { EXPERIENCE_NAV } from "@/lib/experience-story";

export function SiteHeader({
  locale,
  dict,
  customerName,
}: {
  locale: Locale;
  dict: Dictionary;
  customerName?: string | null;
}) {
  const [count, setCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tracked, setTracked] = useState<TrackedOrder | null>(null);

  useEffect(() => {
    const sync = () => setTracked(readTrackedOrder());
    sync();
    return subscribeTrackedOrder(sync);
  }, []);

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
    const handler = (e: PointerEvent) => {
      const nav = document.getElementById("laam-mobile-menu");
      if (nav && !nav.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [menuOpen]);

  const navItems = [
    { href: `/${locale}/menu`, label: dict.nav.menu },
    { href: `/${locale}/experience`, label: EXPERIENCE_NAV[locale] },
    { href: `/${locale}#story`, label: locale === "fr" ? "Notre histoire" : locale === "ar" ? "قصتنا" : "Our Story" },
    { href: `/${locale}#visit`, label: locale === "fr" ? "Nous trouver" : locale === "ar" ? "موقعنا" : "Find Us" },
  ];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-2">

        {/* ── Left: rounded logo badge ── */}
        <Link
          href={`/${locale}`}
          aria-label="LAAM Shawarma & Falafel"
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border-2 border-laam-sand/85 bg-laam-cream px-2.5 py-1.5 shadow-[0_14px_30px_-14px_rgba(8,12,24,0.65)] transition hover:-translate-y-0.5 hover:bg-laam-sand sm:px-3.5"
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
            <span dir="ltr" className="block font-poster text-[20px] font-extrabold uppercase tracking-[0.06em] text-navy">
              LAAM
            </span>
            <span className="block text-[7.5px] font-bold uppercase tracking-[0.22em] text-navy/70">
              {dict.common.brandSub}
            </span>
          </span>
        </Link>

        {/* ── Center: 3 nav links — desktop only ── */}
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

        {/* ── Right: cart + order CTA + mobile menu ── */}
        <div className="pointer-events-auto flex items-center gap-2">
          {tracked && (
            <Link
              href={tracked.trackPath}
              aria-label={`${dict.nav.track} ${tracked.orderNo}`}
              title={`${dict.nav.track} · ${tracked.orderNo}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-laam-sand/70 bg-navy px-3 text-laam-cream shadow-[0_12px_28px_-14px_rgba(8,12,24,0.7)] transition hover:bg-navy-light sm:h-11"
            >
              <PackageSearch className="h-4 w-4" />
              <span className="hidden font-poster text-[12px] font-bold uppercase tracking-[0.08em] lg:inline">
                {dict.nav.track}
              </span>
            </Link>
          )}
          {count > 0 && (
            <Link
              data-cart-target
              href={`/${locale}/order`}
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

          {customerName ? (
            <Link
              href={`/${locale}/loyalty`}
              className="hidden h-10 items-center rounded-full border border-laam-sand/55 bg-navy/85 px-4 font-poster text-[13px] font-bold uppercase tracking-[0.08em] text-laam-cream/90 backdrop-blur-md transition hover:bg-laam-sand/20 hover:text-laam-cream sm:h-11 lg:inline-flex"
            >
              {dict.nav.account}
            </Link>
          ) : (
            <>
              <Link
                href={`/${locale}/login`}
                className="hidden h-10 items-center rounded-full border border-laam-sand/55 bg-navy/85 px-4 font-poster text-[13px] font-bold uppercase tracking-[0.08em] text-laam-cream/90 backdrop-blur-md transition hover:bg-laam-sand/20 hover:text-laam-cream sm:h-11 lg:inline-flex"
              >
                {dict.nav.signIn}
              </Link>
              <Link
                href={`/${locale}/register`}
                className="hidden h-10 items-center rounded-full border-2 border-laam-sand bg-laam-sand px-4 font-poster text-[13px] font-extrabold uppercase tracking-[0.06em] text-navy shadow-[0_14px_30px_-14px_rgba(8,12,24,0.65)] transition hover:bg-laam-cream sm:h-11 lg:inline-flex"
              >
                {dict.nav.join}
              </Link>
            </>
          )}

          <Link
            data-magnet="5"
            href={`/${locale}/menu`}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-laam-sand/85 bg-laam-cream px-3.5 font-poster text-[15px] font-extrabold uppercase tracking-[0.06em] text-navy shadow-[0_14px_30px_-14px_rgba(8,12,24,0.65)] transition hover:-translate-y-0.5 hover:bg-laam-sand sm:h-11 sm:px-5 sm:text-[16px]"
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
              aria-controls="laam-mobile-menu-panel"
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

            <div
              id="laam-mobile-menu-panel"
              className={[
                "absolute end-0 top-12 z-50 w-56 origin-top-right overflow-hidden rounded-2xl border border-laam-sand/30 bg-navy/95 shadow-[0_28px_60px_-20px_rgba(4,8,18,0.9)] backdrop-blur-md transition duration-200",
                menuOpen
                  ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none -translate-y-2 scale-95 opacity-0",
              ].join(" ")}
            >
              <nav className="flex flex-col gap-0.5 p-2" aria-label="Mobile">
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
                {tracked && (
                  <Link
                    href={tracked.trackPath}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-laam-sand/40 px-4 py-3 font-poster text-[14px] font-bold uppercase tracking-[0.06em] text-laam-cream/90 transition hover:bg-laam-sand/15"
                  >
                    <span>{dict.nav.track}</span>
                    <span className="font-mono text-[11px] text-laam-sand/80">{tracked.orderNo}</span>
                  </Link>
                )}
                {customerName ? (
                  <Link
                    href={`/${locale}/loyalty`}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl border border-laam-sand/40 px-4 py-3 text-center font-poster text-[15px] font-bold uppercase tracking-[0.06em] text-laam-cream/90 transition hover:bg-laam-sand/15"
                  >
                    {dict.nav.account}
                  </Link>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    <Link
                      href={`/${locale}/login`}
                      onClick={() => setMenuOpen(false)}
                      className="rounded-xl border border-laam-sand/40 px-3 py-3 text-center font-poster text-[14px] font-bold uppercase tracking-[0.06em] text-laam-cream/90 transition hover:bg-laam-sand/15"
                    >
                      {dict.nav.signIn}
                    </Link>
                    <Link
                      href={`/${locale}/register`}
                      onClick={() => setMenuOpen(false)}
                      className="rounded-xl bg-laam-sand px-3 py-3 text-center font-poster text-[14px] font-extrabold uppercase tracking-[0.06em] text-navy transition hover:bg-laam-cream"
                    >
                      {dict.nav.join}
                    </Link>
                  </div>
                )}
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
