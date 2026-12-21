import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  ChevronDown,
  Clock,
  Flame,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { buildWhatsAppLink } from "@/lib/providers";
import { formatMoney } from "@/lib/money";
import { SafeImage } from "@/components/site/safe-image";
import { ShawarmaStack } from "@/components/site/shawarma-assembly";
import { HomeCinematic } from "@/components/site/home-cinematic";
import { EdgeWave } from "@/components/site/edge-wave";

export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const [featured, allProducts] = await Promise.all([
    prisma.product.findMany({
      where: { isFeatured: true, isAvailable: true },
      include: { category: true },
      orderBy: { sortOrder: "asc" },
      take: 8,
    }),
    prisma.product.findMany({
      where: { isAvailable: true },
      select: { nameEn: true, nameFr: true, nameAr: true },
      orderBy: { sortOrder: "asc" },
      take: 14,
    }),
  ]);

  const productName = (p: { nameEn: string; nameFr: string; nameAr: string }) =>
    locale === "fr" ? p.nameFr : locale === "ar" ? p.nameAr : p.nameEn;
  const categoryName = (c: { nameEn: string; nameFr: string; nameAr: string }) =>
    locale === "fr" ? c.nameFr : locale === "ar" ? c.nameAr : c.nameEn;

  const dishNames = allProducts.length
    ? allProducts.map(productName)
    : [
        "Chicken Shawarma",
        "Falafel Wrap",
        "Mixed Shawarma",
        "Shawarma Platter",
        "Yemeni Khubz",
        "Karak Tea",
        "Arabic Coffee",
        "Fresh Juice",
      ];
  const half = Math.ceil(dishNames.length / 2);
  const rowA = dishNames.slice(0, half);
  const rowB = dishNames.slice(half).length ? dishNames.slice(half) : rowA;

  const ribbonA = ["Shawarma", "Falafel", "Khubz", "Karak Tea", "Fresh Daily"];
  const ribbonB = ["Authentic Middle Eastern", "Authentic Flavors", "Port Louis"];

  const buildSteps = [
    dict.home.buildStep1,
    dict.home.buildStep2,
    dict.home.buildStep3,
    dict.home.buildStep4,
    dict.home.buildStep5,
    dict.home.buildStep6,
  ];

  const whatsAppHref = buildWhatsAppLink("Hello LAAM! I would like to place an order.");

  const orderSteps = [
    { num: "01", title: "Pick your wrap", text: "Shawarma, falafel, khubz or karak." },
    { num: "02", title: "Order or visit", text: "Tap online or walk straight to the counter." },
    { num: "03", title: "Grab & enjoy", text: "Hot off the grill, wrapped tight." },
  ];

  const perks = [
    { icon: Flame, label: "Fresh Daily" },
    { icon: Award, label: "Authentic" },
    { icon: ShoppingBag, label: "Takeaway" },
    { icon: Sparkles, label: "Loyalty Card" },
  ];

  return (
    <div id="top" data-laam-home className="overflow-x-clip bg-navy text-laam-cream">
      <HomeCinematic />

      {/* =====================================================================
          01 — HERO (Full-bleed Shop Navy #1A2948 + interactive floating center)
         ===================================================================== */}
      <section
        data-laam-hero
        className="relative isolate flex min-h-[100svh] flex-col justify-between overflow-hidden bg-navy px-4 pb-8 pt-24 sm:px-8 sm:pt-28"
      >
        {/* Subtle navy radial glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_62%_55%_at_50%_46%,rgba(216,192,160,0.16),transparent_70%)]"
        />

        {/* Top micro-line */}
        <p
          data-laam-hero-fade
          className="mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-[10px] font-bold uppercase tracking-[0.28em] text-laam-cream/75 sm:text-[11px]"
        >
          <span>Shawarma &amp; Falafel</span>
          <span className="text-laam-sand">Authentic Middle Eastern</span>
          <span>Port Louis</span>
        </p>

        {/* Giant poster LAAM display + interactive floating logo centerpiece */}
        <div className="relative mx-auto my-auto flex w-full max-w-[84rem] flex-col items-center justify-center py-6 sm:py-10">
          <h1
            data-laam-hero-title
            aria-label="LAAM"
            className="pointer-events-auto select-none text-center font-poster text-[clamp(7.5rem,28vw,23rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.02em] text-laam-cream"
          >
            LAAM
          </h1>

          {/* Floating interactive LAAM medallion (click to spin & bounce!) */}
          <button
            type="button"
            data-laam-hero-center
            data-cursor-label="Tap!"
            aria-label="Spin LAAM emblem"
            className="group relative -mt-[14vw] flex h-[clamp(12rem,24vw,20rem)] w-[clamp(12rem,24vw,20rem)] cursor-pointer items-center justify-center overflow-hidden rounded-full border-4 border-laam-sand bg-navy shadow-[0_36px_80px_-24px_rgba(6,10,22,0.9)] transition hover:shadow-[0_38px_90px_-20px_rgba(216,192,160,0.35)] sm:-mt-[13rem]"
          >
            <Image
              src="/brand/logo/laam-logo.jpg"
              alt="LAAM Shawarma & Falafel"
              width={480}
              height={480}
              priority
              className="h-full w-full scale-[1.12] object-cover object-center transition duration-500 group-hover:scale-[1.18]"
            />
          </button>

          {/* Orbiting circular food/ingredient medallions */}
          <div
            data-laam-orbit
            className="orbit-a absolute start-[4%] top-[12%] hidden h-24 w-24 overflow-hidden rounded-full border-2 border-laam-sand/85 bg-navy shadow-[0_20px_40px_-18px_rgba(6,10,22,0.9)] md:block lg:h-28 lg:w-28"
          >
            <SafeImage src="/brand/products/chicken-shawarma.webp" alt="" sizes="112px" />
          </div>

          <div
            data-laam-orbit
            className="orbit-b absolute end-[5%] top-[18%] hidden h-20 w-20 overflow-hidden rounded-full border-2 border-laam-sand/85 bg-navy shadow-[0_20px_40px_-18px_rgba(6,10,22,0.9)] md:block lg:h-24 lg:w-24"
          >
            <SafeImage src="/brand/products/falafel-wrap.webp" alt="" sizes="96px" />
          </div>

          <div
            data-laam-orbit
            className="orbit-c absolute bottom-[10%] start-[10%] hidden h-20 w-20 overflow-hidden rounded-full border-2 border-laam-sand/80 bg-navy shadow-[0_20px_40px_-18px_rgba(6,10,22,0.9)] md:block lg:h-24 lg:w-24"
          >
            <SafeImage src="/brand/products/khubz-yemeni.webp" alt="" sizes="96px" />
          </div>

          <div
            data-laam-orbit
            className="orbit-d absolute bottom-[12%] end-[8%] hidden h-24 w-24 overflow-hidden rounded-full border-2 border-laam-sand/80 bg-navy shadow-[0_20px_40px_-18px_rgba(6,10,22,0.9)] md:block lg:h-28 lg:w-28"
          >
            <SafeImage src="/brand/products/karak-tea.webp" alt="" sizes="112px" />
          </div>

          {/* Rotating circular stamp badge */}
          <div
            aria-hidden
            dir="ltr"
            className="absolute end-[1%] top-[-4%] hidden h-28 w-28 items-center justify-center rounded-full border border-laam-sand/50 bg-navy/85 backdrop-blur-sm lg:flex"
          >
            <svg viewBox="0 0 100 100" className="seal-spin h-full w-full">
              <defs>
                <path id="laam-hero-seal" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" fill="none" />
              </defs>
              <text
                className="fill-laam-sand font-bold uppercase"
                style={{ fontSize: "7.2px", letterSpacing: "1.6px" }}
              >
                <textPath href="#laam-hero-seal" startOffset="0">
                  LAAM · SHAWARMA &amp; FALAFEL · FRESH DAILY ·
                </textPath>
              </text>
            </svg>
            <Star className="absolute h-5 w-5 fill-laam-sand text-laam-sand" />
          </div>
        </div>

        {/* Bottom minimal hero bar */}
        <div
          data-laam-hero-fade
          className="relative z-10 mx-auto grid w-full max-w-[84rem] items-end gap-5 sm:grid-cols-3"
        >
          <p className="max-w-xs font-poster text-xl font-bold uppercase leading-[1.05] tracking-[0.02em] text-laam-cream sm:text-2xl">
            Authentic Middle Eastern flavors, made fresh every day.
          </p>

          <a
            href="#story"
            className="mx-auto hidden flex-col items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-laam-sand/80 transition hover:text-laam-cream sm:flex"
          >
            <span>Scroll</span>
            <ChevronDown className="h-4 w-4 animate-floaty" />
          </a>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <Link
              href={`/${locale}/order`}
              data-magnetic=""
              data-cursor-label="Yalla!"
              className="inline-flex items-center gap-2 rounded-full bg-laam-sand px-6 py-3 font-poster text-lg font-extrabold uppercase tracking-[0.05em] text-navy-deep shadow-[0_14px_30px_-14px_rgba(6,10,22,0.8)] transition hover:bg-laam-cream"
            >
              {dict.nav.orderNow}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-laam-sand/80">
              {dict.contact.hoursValue}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          02 — DOUBLE CROSSED TILTED MARQUEE RIBBONS
         ===================================================================== */}
      <div className="laam-ribbon-wrap" dir="ltr">
        <div className="laam-ribbon laam-ribbon-sand">
          <div className="laam-ribbon-track">
            {[0, 1].map((g) => (
              <div key={g} aria-hidden={g === 1} className="flex shrink-0 items-center gap-8 pe-8">
                {[0, 1, 2].map((r) => (
                  <span key={r} className="flex items-center gap-8">
                    {ribbonA.map((item) => (
                      <span key={`${g}-${r}-${item}`} className="flex items-center gap-8">
                        <span className="whitespace-nowrap font-poster text-2xl font-extrabold uppercase tracking-[0.06em] sm:text-3xl">
                          {item}
                        </span>
                        <Star className="h-4 w-4 shrink-0 fill-navy text-navy" />
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="laam-ribbon laam-ribbon-cream">
          <div className="laam-ribbon-track laam-ribbon-track--rev">
            {[0, 1].map((g) => (
              <div key={g} aria-hidden={g === 1} className="flex shrink-0 items-center gap-8 pe-8">
                {[0, 1, 2].map((r) => (
                  <span key={r} className="flex items-center gap-8">
                    {ribbonB.map((item) => (
                      <span key={`${g}-${r}-${item}`} className="flex items-center gap-8">
                        <span className="whitespace-nowrap font-display text-lg font-semibold italic sm:text-xl">
                          {item}
                        </span>
                        <span className="text-gold-dark">✦</span>
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          03 — PERFORATED POSTAGE-STAMP EDITORIAL CARD (#story)
         ===================================================================== */}
      <section
        id="story"
        className="relative isolate overflow-hidden bg-navy px-4 py-20 sm:px-8 sm:py-28"
      >
        <div className="relative mx-auto max-w-4xl">
          {/* Flanked tilted parallax food photos */}
          <div
            data-laam-float="42"
            data-laam-rot="-7"
            className="absolute -start-10 -top-8 z-10 hidden w-44 overflow-hidden rounded-2xl border-4 border-laam-cream bg-navy shadow-[0_28px_60px_-24px_rgba(6,10,22,0.9)] lg:block xl:-start-24 xl:w-52"
          >
            <div className="relative aspect-[4/5]">
              <SafeImage src="/brand/products/mixed-shawarma.webp" alt="LAAM Shawarma" sizes="208px" />
            </div>
          </div>

          <div
            data-laam-float="-36"
            data-laam-rot="6"
            className="absolute -bottom-10 -end-10 z-10 hidden w-44 overflow-hidden rounded-2xl border-4 border-laam-cream bg-navy shadow-[0_28px_60px_-24px_rgba(6,10,22,0.9)] lg:block xl:-end-24 xl:w-52"
          >
            <div className="relative aspect-[4/5]">
              <SafeImage src="/brand/products/falafel-platter.webp" alt="LAAM Falafel" sizes="208px" />
            </div>
          </div>

          {/* Perforated postage-stamp card */}
          <article className="stamp-card-outer">
            <div className="stamp-card-frame">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-navy/15 pb-5">
                <h2
                  data-laam-split
                  data-laam-jelly-color="#9f7c4e"
                  className="font-poster text-5xl font-extrabold uppercase tracking-[0.04em] text-navy sm:text-7xl"
                >
                  LAAM
                </h2>
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-dark">
                  [LAAM] · noun · authentic flavor
                </span>
              </div>

              <p
                data-laam-words
                className="mt-7 font-display text-xl leading-relaxed text-navy sm:text-3xl sm:leading-[1.4]"
              >
                Warm stone-oven khubz, slow-roasted shawarma, and crispy golden falafel made fresh every morning in Plaine Verte. Simple menu, real spices, zero shortcuts.
              </p>

              <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy/65">
                  Fresh daily · Halal · Family owned
                </p>
                <p
                  data-laam-wipe
                  className="font-display text-2xl font-semibold italic text-navy sm:text-3xl"
                >
                  One wrap is never enough.
                </p>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* =====================================================================
          04 — PINNED SCROLL-DRIVEN SHAWARMA BUILDER (#build)
         ===================================================================== */}
      <section data-laam-build className="relative isolate overflow-hidden bg-navy">
        <div
          data-laam-build-inner
          className="flex min-h-[100svh] flex-col justify-center px-4 py-16 sm:px-8 lg:py-14"
        >
          <div className="mx-auto grid w-full max-w-[84rem] items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">
                {dict.home.buildKicker}
              </p>
              <h2
                data-laam-split
                className="mt-3 font-poster text-5xl font-extrabold uppercase leading-[0.92] text-laam-cream sm:text-7xl"
              >
                Simple. Fresh. Rolled.
              </h2>

              <ol className="mt-7 max-w-md border-t border-laam-sand/20">
                {buildSteps.map((step, i) => (
                  <li key={step} data-laam-build-step className="laam-build-step">
                    <span className="laam-build-num">0{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-7 max-w-md">
                <div className="laam-build-progress">
                  <span data-laam-build-bar className="laam-build-progress-fill" />
                </div>
              </div>
            </div>

            <div className="relative rounded-[2.25rem] border border-laam-sand/30 bg-navy-deep/55 p-6 shadow-[0_36px_80px_-32px_rgba(6,10,22,0.9)] sm:p-10">
              <div data-laam-build-stage className="laam-build-stage">
                <ShawarmaStack />
                <span
                  data-laam-build-ready
                  className="inline-flex items-center gap-1.5 rounded-full bg-laam-sand px-4 py-2 font-poster text-sm font-extrabold uppercase tracking-[0.08em] text-navy-deep shadow-[0_14px_30px_-14px_rgba(6,10,22,0.85)]"
                  style={{ position: "absolute", top: "0.25rem", insetInlineEnd: "0.25rem", zIndex: 9 }}
                >
                  <Star className="h-3.5 w-3.5 fill-navy text-navy" />
                  {dict.home.buildReady}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          05 — PINNED HORIZONTAL FOOD GALLERY (#gallery)
         ===================================================================== */}
      {featured.length > 0 ? (
        <section data-laam-gallery className="relative isolate overflow-hidden bg-navy">
          <div
            data-laam-gallery-pin
            className="flex min-h-[100svh] flex-col justify-center overflow-hidden py-16 lg:py-0"
          >
            {/* Giant scrolling watermark */}
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              <span
                data-laam-gallery-giant
                className="laam-outline absolute start-0 top-1/2 block -translate-y-1/2 whitespace-nowrap font-poster text-[32vw] font-extrabold uppercase leading-none opacity-45"
              >
                FLAVORS
              </span>
            </div>

            <div className="relative z-10 mx-auto w-full max-w-[84rem] px-4 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">
                    Signature picks
                  </p>
                  <h2
                    data-laam-split
                    className="mt-2 font-poster text-5xl font-extrabold uppercase leading-[0.9] text-laam-cream sm:text-7xl"
                  >
                    House Favorites
                  </h2>
                </div>
                <p className="hidden text-[11px] font-bold uppercase tracking-[0.24em] text-laam-sand/75 lg:block">
                  Scroll →
                </p>
              </div>
            </div>

            <div className="cine-gallery-viewport relative z-10 mt-10 overflow-x-auto pb-4 lg:mt-12 lg:overflow-visible lg:pb-0">
              <div
                data-laam-gallery-track
                className="flex w-max items-center gap-5 px-4 sm:gap-7 sm:px-8 lg:px-[max(2rem,calc((100vw-84rem)/2))]"
              >
                {featured.map((item, idx) => (
                  <Link
                    key={item.id}
                    data-laam-gallery-card
                    data-cursor-label="Taste!"
                    href={`/${locale}/menu/${item.slug}`}
                    className="group relative block w-[74vw] max-w-[20rem] shrink-0 overflow-hidden rounded-[2rem] border-2 border-laam-sand/35 bg-navy-deep shadow-[0_32px_70px_-30px_rgba(4,8,18,0.95)] lg:w-[clamp(17rem,24vw,22rem)]"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden">
                      <SafeImage
                        src={item.image}
                        alt={productName(item)}
                        sizes="(max-width: 1023px) 74vw, 24vw"
                        className="transition duration-700 group-hover:scale-105"
                      />
                      <span
                        aria-hidden
                        className="absolute start-4 top-3 font-poster text-5xl font-extrabold text-laam-cream/35"
                      >
                        0{idx + 1}
                      </span>
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep via-navy-deep/65 to-transparent p-5 pt-20">
                        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-laam-sand">
                          {categoryName(item.category)}
                        </p>
                        <h3 className="mt-1 font-poster text-3xl font-extrabold uppercase leading-none text-laam-cream">
                          {productName(item)}
                        </h3>
                        <p className="mt-1.5 text-sm font-bold text-laam-sand">
                          {formatMoney(Number(item.price))}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}

                {/* End-cap circular CTA badge (Bar Topas signature) */}
                <Link
                  href={`/${locale}/menu`}
                  data-magnetic=""
                  data-cursor-label="Menu!"
                  className="mx-4 flex h-52 w-52 shrink-0 flex-col items-center justify-center rounded-full border-2 border-laam-sand bg-laam-sand text-center text-navy-deep shadow-[0_30px_60px_-24px_rgba(4,8,18,0.9)] transition hover:scale-105 hover:bg-laam-cream sm:h-64 sm:w-64"
                >
                  <span className="font-poster text-4xl font-extrabold uppercase leading-none sm:text-5xl">
                    Full
                    <br />
                    Menu
                  </span>
                  <ArrowUpRight className="mt-2 h-7 w-7" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* =====================================================================
          06 — DOUBLE COUNTER-SCROLLING DISH NAMES TICKER
         ===================================================================== */}
      <section className="relative overflow-hidden bg-navy py-16 sm:py-24">
        <div className="mx-auto max-w-[84rem] px-4 text-center sm:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">
            No complicated menu
          </p>
          <h2
            data-laam-split
            className="mt-2 font-poster text-4xl font-extrabold uppercase leading-none text-laam-cream sm:text-6xl"
          >
            Just Good Food.
          </h2>
        </div>

        <div dir="ltr" className="mt-10 -rotate-1 space-y-3 overflow-hidden">
          <div className="laam-names-track">
            {[0, 1].map((g) => (
              <div key={g} aria-hidden={g === 1} className="flex shrink-0 items-center gap-6 pe-6">
                {rowA.map((name) => (
                  <span
                    key={`${g}-${name}`}
                    className="whitespace-nowrap rounded-full border border-laam-sand/30 bg-navy-light/55 px-6 py-2.5 font-poster text-2xl font-extrabold uppercase tracking-[0.04em] text-laam-cream sm:text-4xl"
                  >
                    {name}
                  </span>
                ))}
              </div>
            ))}
          </div>

          <div className="laam-names-track laam-names-track--rev">
            {[0, 1].map((g) => (
              <div key={g} aria-hidden={g === 1} className="flex shrink-0 items-center gap-6 pe-6">
                {rowB.map((name) => (
                  <span
                    key={`${g}-${name}`}
                    className="whitespace-nowrap rounded-full border border-laam-sand/50 bg-laam-sand/12 px-6 py-2.5 font-poster text-2xl font-extrabold uppercase tracking-[0.04em] text-laam-sand sm:text-4xl"
                  >
                    {name}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            href={`/${locale}/menu`}
            data-magnetic=""
            data-cursor-label="Menu!"
            className="inline-flex items-center gap-2 rounded-full border border-laam-sand/60 px-7 py-3 font-poster text-lg font-extrabold uppercase tracking-[0.06em] text-laam-sand transition hover:bg-laam-sand hover:text-navy-deep"
          >
            {dict.common.viewMenu}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Scalloped Wave: Navy -> Warm Cream */}
      <EdgeWave top="#1A2948" bottom="#F4ECE0" />

      {/* =====================================================================
          07 — EASY TO ORDER (Warm Cream #F4ECE0 + Pinned Duo Split Wipe)
         ===================================================================== */}
      <section className="relative isolate overflow-hidden bg-laam-cream px-4 py-20 text-navy sm:px-8 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-gold-dark">
              Fast &amp; Easy
            </p>
            <h2
              data-laam-split
              data-laam-jelly-color="#9f7c4e"
              className="mt-2 font-poster text-5xl font-extrabold uppercase leading-[0.9] text-navy sm:text-8xl"
            >
              Pick. Order. Enjoy.
            </h2>
            <p
              data-laam-wipe
              className="mx-auto mt-3 font-display text-2xl italic text-navy/70 sm:text-3xl"
            >
              Good times, warm bread.
            </p>
          </div>

          {/* Pinned Duo Split Wipe Card (Bar Topas signature) */}
          <div data-laam-duo className="mt-12 sm:mt-16">
            <div data-laam-duo-pin className="duo-stage">
              {/* Base layer — Dish Photo */}
              <div className="duo-layer">
                <SafeImage
                  src="/brand/hero.png"
                  alt="LAAM fresh spread"
                  sizes="(max-width: 1024px) 100vw, 960px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/70 via-transparent to-transparent" />
                <span className="absolute bottom-5 start-5 rounded-full bg-laam-cream/95 px-4 py-1.5 font-poster text-sm font-extrabold uppercase tracking-[0.08em] text-navy">
                  Fresh off the grill
                </span>
              </div>

              {/* Reveal layer — LAAM Navy Brand Panel */}
              <div
                data-laam-duo-reveal
                className="duo-layer flex flex-col items-center justify-center bg-navy p-8 text-center text-laam-cream"
              >
                <div className="relative h-40 w-40 overflow-hidden rounded-full border-4 border-laam-sand shadow-[0_24px_60px_-20px_rgba(6,10,22,0.9)] sm:h-52 sm:w-52">
                  <Image
                    src="/brand/logo/laam-logo.jpg"
                    alt="LAAM Shawarma & Falafel"
                    width={400}
                    height={400}
                    className="h-full w-full scale-[1.15] object-cover"
                  />
                </div>
                <p className="mt-6 font-poster text-3xl font-extrabold uppercase tracking-[0.06em] text-laam-sand sm:text-5xl">
                  Made for sharing
                </p>
              </div>

              {/* Vertical glowing sand wipe divider */}
              <span data-laam-duo-divider aria-hidden className="duo-divider" />
            </div>
          </div>

          {/* Scroll-scrubbed brush arch accent SVG */}
          <svg
            aria-hidden
            viewBox="0 0 600 60"
            className="mx-auto mt-12 h-10 w-full max-w-md text-gold-dark"
            fill="none"
          >
            <path
              data-laam-draw
              d="M20 46 Q 180 6, 300 32 T 580 22"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>

          {/* 3-Step horizontal strip */}
          <div data-laam-group className="mt-10 grid gap-6 sm:grid-cols-3">
            {orderSteps.map((s) => (
              <div
                key={s.num}
                data-laam-item
                className="flex flex-col items-center rounded-[1.75rem] border border-navy/12 bg-white/75 p-6 text-center shadow-[0_20px_45px_-28px_rgba(18,29,54,0.35)]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-navy font-poster text-xl font-extrabold text-laam-sand">
                  {s.num}
                </span>
                <h3 className="mt-4 font-poster text-2xl font-extrabold uppercase tracking-[0.03em] text-navy">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm text-navy/70">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scalloped Wave: Cream -> Warm Sand */}
      <EdgeWave top="#F4ECE0" bottom="#D8C0A0" flip />

      {/* =====================================================================
          08 — OPENING HOURS (Warm Sand #D8C0A0 + Navy Disc Showcase)
         ===================================================================== */}
      <section className="relative isolate overflow-hidden bg-laam-sand px-4 py-20 text-navy sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-[84rem] items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-navy/75">
              <Clock className="h-4 w-4" />
              {dict.contact.hoursTitle}
            </p>
            <h2
              data-laam-split
              data-laam-jelly-color="#121d36"
              className="mt-3 font-poster text-6xl font-extrabold uppercase leading-[0.88] text-navy sm:text-8xl"
            >
              Open Daily
            </h2>

            <div className="mt-8 space-y-4 border-t-2 border-navy/15 pt-6 font-poster text-3xl font-extrabold uppercase tracking-[0.02em] sm:text-5xl">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-navy/65">Sat – Thu</span>
                <span>10:00 → 22:00</span>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-navy/65">Friday</span>
                <span>14:00 → 22:00</span>
              </div>
            </div>

            <p
              data-laam-wipe
              className="mt-6 font-display text-2xl italic text-navy/80 sm:text-3xl"
            >
              Hot off the spit till late.
            </p>
          </div>

          {/* Navy circular disc holding floating drink & wrap visuals (Bar Topas echo) */}
          <div className="relative mx-auto flex aspect-square w-full max-w-[26rem] items-center justify-center rounded-full bg-navy p-8 shadow-[0_38px_80px_-28px_rgba(18,29,54,0.65)]">
            <div
              data-laam-float="26"
              data-laam-rot="-6"
              className="relative h-56 w-56 overflow-hidden rounded-full border-4 border-laam-sand shadow-2xl sm:h-64 sm:w-64"
            >
              <SafeImage src="/brand/products/karak-tea.webp" alt="Karak Tea" sizes="256px" />
              <span aria-hidden className="steam left-[30%] top-[10%]" />
            </div>

            <div
              data-laam-float="-22"
              data-laam-rot="8"
              className="absolute -bottom-3 -start-3 h-28 w-28 overflow-hidden rounded-full border-4 border-laam-cream shadow-xl sm:h-32 sm:w-32"
            >
              <SafeImage src="/brand/products/fresh-juice.webp" alt="Fresh Juice" sizes="128px" />
            </div>

            <div
              data-laam-float="18"
              data-laam-rot="-10"
              className="absolute -end-3 top-6 h-24 w-24 overflow-hidden rounded-full border-4 border-laam-sand shadow-xl sm:h-28 sm:w-28"
            >
              <SafeImage src="/brand/products/arabic-coffee.webp" alt="Arabic Coffee" sizes="112px" />
            </div>
          </div>
        </div>
      </section>

      {/* Scalloped Wave: Sand -> Deep Slate Navy */}
      <EdgeWave top="#D8C0A0" bottom="#14223D" />

      {/* =====================================================================
          09 — VISIT & MAP (Deep Slate Navy #14223D)
         ===================================================================== */}
      <section className="relative isolate overflow-hidden bg-slate-navy text-laam-cream">
        {/* Top subtle location marquee */}
        <div dir="ltr" className="overflow-hidden border-b border-laam-sand/20 py-3">
          <div className="laam-names-track text-xs font-bold uppercase tracking-[0.28em] text-laam-sand/85">
            {[0, 1].map((g) => (
              <div key={g} aria-hidden={g === 1} className="flex shrink-0 items-center gap-8 pe-8">
                {[0, 1, 2, 3].map((r) => (
                  <span key={`${g}-${r}`} className="flex items-center gap-8 whitespace-nowrap">
                    <span>Plaine Verte</span>
                    <span>·</span>
                    <span>Port Louis</span>
                    <span>·</span>
                    <span>LAAM Shawarma &amp; Falafel</span>
                    <span>·</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto grid max-w-[84rem] items-center gap-12 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-2">
          {/* Giant background outline */}
          <span
            aria-hidden
            className="laam-outline pointer-events-none absolute -bottom-10 start-6 select-none font-poster text-[16rem] font-extrabold uppercase leading-none opacity-25"
          >
            HERE
          </span>

          <div className="relative z-10">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">
              <MapPin className="h-4 w-4" />
              {dict.contact.addressTitle}
            </p>
            <h2
              data-laam-split
              className="mt-2 font-poster text-5xl font-extrabold uppercase leading-[0.92] text-laam-cream sm:text-7xl"
            >
              Find Us in Plaine Verte
            </h2>
            <p className="mt-4 text-base text-laam-cream/75">{dict.contact.addressValue}</p>

            {/* 4 clean pill action buttons */}
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="https://www.google.com/maps?q=Plaine+Verte,+Port+Louis,+Mauritius"
                target="_blank"
                rel="noreferrer"
                data-magnetic=""
                data-cursor-label="Go!"
                className="inline-flex items-center gap-2 rounded-full bg-laam-cream px-5 py-2.5 font-poster text-base font-extrabold uppercase tracking-[0.04em] text-navy transition hover:bg-laam-sand"
              >
                {dict.home.directions}
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="tel:+23057862535"
                data-magnetic=""
                className="inline-flex items-center gap-2 rounded-full border border-laam-sand/55 px-5 py-2.5 text-sm font-bold text-laam-cream transition hover:bg-laam-sand hover:text-navy-deep"
              >
                <Phone className="h-4 w-4" />
                <span dir="ltr">+230 5786 2535</span>
              </a>
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noreferrer"
                data-magnetic=""
                className="inline-flex items-center gap-2 rounded-full border border-laam-sand/55 px-5 py-2.5 text-sm font-bold text-laam-cream transition hover:bg-laam-sand hover:text-navy-deep"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <Link
                href={`/${locale}/menu`}
                data-magnetic=""
                className="inline-flex items-center gap-2 rounded-full border border-laam-sand/55 px-5 py-2.5 text-sm font-bold text-laam-cream transition hover:bg-laam-sand hover:text-navy-deep"
              >
                {dict.nav.menu}
              </Link>
            </div>

            {/* 4 minimal icon perks */}
            <div data-laam-group className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {perks.map((perk) => (
                <div key={perk.label} data-laam-item className="flex flex-col items-center gap-2 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-laam-cream text-navy shadow-lg">
                    <perk.icon className="h-6 w-6" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-laam-sand">
                    {perk.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Rounded Google Maps frame with overlapping rotating stamp */}
          <div className="relative z-10">
            <div className="relative overflow-hidden rounded-[2rem] border-2 border-laam-sand/55 bg-navy shadow-[0_36px_80px_-28px_rgba(4,8,18,0.9)]">
              <div className="relative min-h-[24rem] sm:min-h-[28rem]">
                <iframe
                  title={dict.contact.mapTitle}
                  src="https://www.google.com/maps?q=Plaine%20Verte%2C%20Port%20Louis%2C%20Mauritius&output=embed"
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <div
              aria-hidden
              dir="ltr"
              className="absolute -bottom-6 -end-4 hidden h-24 w-24 items-center justify-center rounded-full border-2 border-laam-sand bg-navy shadow-xl sm:flex"
            >
              <svg viewBox="0 0 100 100" className="seal-spin h-full w-full">
                <defs>
                  <path id="laam-visit-seal" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" fill="none" />
                </defs>
                <text
                  className="fill-laam-sand font-bold uppercase"
                  style={{ fontSize: "7.5px", letterSpacing: "1.5px" }}
                >
                  <textPath href="#laam-visit-seal" startOffset="0">
                    PLAINE VERTE · PORT LOUIS · LAAM ·
                  </textPath>
                </text>
              </svg>
              <MapPin className="absolute h-5 w-5 text-laam-cream" />
            </div>
          </div>
        </div>
      </section>

      {/* Scalloped Wave: Deep Slate Navy -> Shop Navy Footer */}
      <EdgeWave top="#14223D" bottom="#1A2948" flip />
    </div>
  );
}
