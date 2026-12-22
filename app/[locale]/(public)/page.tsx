import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { buildWhatsAppLink } from "@/lib/providers";
import { formatMoney } from "@/lib/money";
import { FALLBACK_PRODUCTS } from "@/lib/menu-fallback";
import { SafeImage } from "@/components/site/safe-image";
import { EdgeWave } from "@/components/site/edge-wave";
import { BrandDoodles } from "@/components/site/brand-doodles";
import { SpinBadge } from "@/components/site/spin-badge";
import {
  HomeCinematicClient as HomeCinematic,
  ShawarmaStackClient as ShawarmaStack,
  HeroScene3DClient as HeroScene3D,
  BuilderScene3DClient as BuilderScene3D,
  DrinksScene3DClient as DrinksScene3D,
  FloatingIngredientsClient as FloatingIngredients,
  ScrollIndicatorClient as ScrollIndicator,
} from "@/components/site/scene-clients";

export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const dbFeatured = await prisma.product.findMany({
    where: { isFeatured: true, isAvailable: true },
    include: { category: true },
    orderBy: { sortOrder: "asc" },
    take: 6,
  });

  const featured = dbFeatured.length > 0 ? dbFeatured : FALLBACK_PRODUCTS;

  const productName = (p: { nameEn: string; nameFr: string; nameAr: string }) =>
    locale === "fr" ? p.nameFr : locale === "ar" ? p.nameAr : p.nameEn;
  const categoryName = (c: { nameEn: string; nameFr: string; nameAr: string }) =>
    locale === "fr" ? c.nameFr : locale === "ar" ? c.nameAr : c.nameEn;

  const ribbonA = ["Shawarma", "Falafel", "Khubz", "Karak Tea", "Fresh Daily"];
  const ribbonB = ["Plaine Verte", "Port Louis", "Made Fresh"];

  const buildSteps = [
    dict.home.buildStep1,
    dict.home.buildStep2,
    dict.home.buildStep3,
    dict.home.buildStep4,
    dict.home.buildStep5,
    dict.home.buildStep6,
  ];

  const whatsAppHref = buildWhatsAppLink("Hello LAAM! I would like to place an order.");

  return (
    <div id="top" data-laam-home className="overflow-x-clip bg-navy text-laam-cream">
      <HomeCinematic />

      {/* =====================================================================
          01 — HERO (Full-bleed Navy + interactive spinning emblem & orbits)
         ===================================================================== */}
      <section
        data-laam-hero
        data-topas-skew
        className="relative isolate flex min-h-[100svh] flex-col justify-between overflow-hidden bg-navy px-4 pb-8 pt-24 sm:px-8 sm:pt-28"
      >
        {/* Radial glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_62%_55%_at_50%_46%,rgba(216,192,160,0.16),transparent_70%)]"
        />

        {/* Giant kinetic background word — drifts horizontally on scroll like bar-topas.ch */}
        <div
          aria-hidden
          data-topas-kinetic="left"
          data-topas-amount="12"
          className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 overflow-hidden"
        >
          <span className="block whitespace-nowrap font-poster text-[clamp(10rem,42vw,36rem)] font-extrabold uppercase leading-none tracking-[-0.04em] text-laam-cream/[0.045] select-none">
            SHAWARMA&nbsp;&nbsp;FALAFEL
          </span>
        </div>

        {/* Second kinetic layer — opposite direction */}
        <div
          aria-hidden
          data-topas-kinetic="right"
          data-topas-amount="8"
          className="pointer-events-none absolute inset-x-0 bottom-[15%] -z-10 overflow-hidden"
        >
          <span className="block whitespace-nowrap font-poster text-[clamp(6rem,22vw,18rem)] font-extrabold uppercase leading-none tracking-[0.08em] text-laam-sand/[0.055] select-none">
            LAAM&nbsp;·&nbsp;LAAM&nbsp;·&nbsp;LAAM&nbsp;·&nbsp;LAAM&nbsp;·
          </span>
        </div>

        {/* Floating food ingredients — bar-topas.ch style scattered items */}
        <FloatingIngredients />

        {/* Spinning circular badge — top-right, bar-topas.ch style */}
        <div
          className="absolute end-6 top-20 z-30 hidden md:block"
          data-topas-spin
          aria-hidden
        >
          <SpinBadge
            text="LAAM · SHAWARMA & FALAFEL · PORT LOUIS ·"
            size={148}
          />
        </div>

        <div className="relative mx-auto my-auto flex w-full max-w-[84rem] flex-col items-center justify-center py-6 sm:py-10">
          <h1
            data-laam-hero-title
            aria-label="LAAM"
            className="pointer-events-auto select-none text-center font-poster text-[clamp(7.5rem,28vw,23rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.02em] text-laam-cream"
          >
            LAAM
          </h1>

          {/* Floating interactive LAAM medallion — tap or click to spin & bounce */}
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

          {/* 4 Orbiting dish medallions */}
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
        </div>

        {/* Clean minimal bottom hero row */}
        <div
          data-laam-hero-fade
          className="relative z-10 mx-auto grid w-full max-w-[84rem] items-end gap-5 sm:grid-cols-3"
        >
          <p className="max-w-xs font-poster text-xl font-bold uppercase leading-[1.05] tracking-[0.02em] text-laam-cream sm:text-2xl">
            Fresh wraps &amp; falafel, rolled daily.
          </p>

          {/* Animated scroll indicator — bar-topas.ch style */}
          <div className="mx-auto hidden flex-col items-center sm:flex">
            <ScrollIndicator label="Scroll" />
          </div>

          <div className="flex justify-start sm:justify-end">
            <Link
              href={`/${locale}/order`}
              data-magnetic=""
              data-cursor-label="Yalla!"
              className="inline-flex items-center gap-2 rounded-full bg-laam-sand px-6 py-3 font-poster text-lg font-extrabold uppercase tracking-[0.05em] text-navy-deep shadow-[0_14px_30px_-14px_rgba(6,10,22,0.8)] transition hover:bg-laam-cream"
            >
              {dict.nav.orderNow}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Crossed tilted marquee ribbons */}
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
          02 — STORY (#story) — Perforated postage-stamp card
         ===================================================================== */}
      <section
        id="story"
        data-topas-bg="#F4ECE0"
        data-topas-section
        className="relative isolate overflow-hidden bg-navy px-4 py-20 sm:px-8 sm:py-28"
      >
        {/* Kinetic background text */}
        <div aria-hidden data-topas-kinetic="right" data-topas-amount="14"
          className="pointer-events-none absolute inset-x-0 bottom-4 overflow-hidden">
          <span className="block whitespace-nowrap font-poster text-[clamp(5rem,16vw,12rem)] font-extrabold uppercase leading-none tracking-[0.06em] text-laam-sand/[0.06] select-none">
            STORY&nbsp;·&nbsp;STORY&nbsp;·&nbsp;STORY&nbsp;·&nbsp;STORY&nbsp;·
          </span>
        </div>

        <BrandDoodles variant="navy" />

        <div className="relative mx-auto max-w-4xl">

          {/* ── LEFT: Croissant reveal card ── */}
          <div
            data-laam-float="42" data-laam-rot="-7"
            data-story-reveal="left"
            className="absolute -start-10 -top-8 z-10 hidden xl:block xl:-start-28 xl:w-56"
          >
            <div className="story-food-card story-food-card--left">
              <SafeImage src="/brand/products/butter-croissant.webp" alt="Butter Croissant" sizes="224px"
                className="h-full w-full object-cover" />
              <span className="story-food-label">Croissant</span>
              <span className="story-food-badge">Fresh Daily</span>
            </div>
          </div>

          {/* ── RIGHT: Shawarma reveal card ── */}
          <div
            data-laam-float="-36" data-laam-rot="6"
            data-story-reveal="right"
            className="absolute -bottom-10 -end-10 z-10 hidden xl:block xl:-end-28 xl:w-56"
          >
            <div className="story-food-card story-food-card--right">
              <SafeImage src="/brand/products/chicken-shawarma.webp" alt="Chicken Shawarma" sizes="224px"
                className="h-full w-full object-cover" />
              <span className="story-food-label">Shawarma</span>
              <span className="story-food-badge">Halal</span>
            </div>
          </div>

          {/* ── FLOATING MINI ITEMS — unique bakery items ── */}
          <div aria-hidden data-story-reveal="top"
            className="absolute -top-6 left-1/2 z-20 hidden -translate-x-1/2 xl:block">
            <div className="story-mini-item">
              <SafeImage src="/brand/products/glazed-donut.webp" alt="" sizes="72px"
                className="h-full w-full object-cover" />
            </div>
          </div>

          <div aria-hidden data-story-reveal="spin"
            className="absolute -bottom-4 left-[15%] z-20 hidden xl:block">
            <div className="story-mini-item story-mini-item--sm">
              <SafeImage src="/brand/products/karak-tea.webp" alt="" sizes="56px"
                className="h-full w-full object-cover" />
            </div>
          </div>

          <div aria-hidden data-story-reveal="spin"
            className="absolute -top-2 right-[12%] z-20 hidden xl:block">
            <div className="story-mini-item story-mini-item--sm">
              <SafeImage src="/brand/products/cinnamon-roll.webp" alt="" sizes="56px"
                className="h-full w-full object-cover" />
            </div>
          </div>

          <article className="stamp-card-outer" data-topas-scale>
            <div className="stamp-card-frame">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-navy/15 pb-5">
                <h2 data-laam-split data-laam-jelly-color="#9f7c4e" data-topas-slide="left"
                  className="font-poster text-5xl font-extrabold uppercase tracking-[0.04em] text-navy sm:text-7xl">
                  LAAM
                </h2>
                <span data-topas-label className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-dark">
                  Plaine Verte · Port Louis
                </span>
              </div>
              <p data-laam-words className="mt-7 font-display text-xl leading-relaxed text-navy sm:text-3xl sm:leading-[1.4]">
                Warm stone-oven khubz, slow-roasted shawarma, and crispy golden falafel made fresh every morning. Short menu, real spices, zero shortcuts.
              </p>
              <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy/65">
                  Fresh daily · Halal · Family owned
                </p>
                <p data-laam-wipe className="font-display text-2xl font-semibold italic text-navy sm:text-3xl">
                  One wrap is never enough.
                </p>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* =====================================================================
          03 — BUILD (#build) — Pinned scroll-driven ShawarmaStack
         ===================================================================== */}
      <section id="build" data-laam-build data-topas-bg="#121d36" className="relative isolate bg-navy">
        <div
          data-laam-build-inner
          className="flex min-h-[100svh] w-full flex-col justify-center px-4 py-16 sm:px-8 lg:py-14"
        >
          <div className="mx-auto grid w-full max-w-[84rem] items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
            <div>
              <p
                data-topas-label
                className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand"
              >
                {dict.home.buildKicker}
              </p>
              <h2
                data-laam-split
                data-topas-slide="left"
                className="mt-3 font-poster text-5xl font-extrabold uppercase leading-[0.92] text-laam-cream sm:text-7xl"
              >
                Simple. Fresh. Rolled.
              </h2>

              <ol data-topas-cards className="mt-7 max-w-md border-t border-laam-sand/20">
                {buildSteps.map((step, i) => (
                  <li key={step} data-laam-build-step className="laam-build-step">
                    <span className="laam-build-num tabular-nums">0{i + 1}</span>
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
          04 — MENU (#menu) — Pinned horizontal favorites gallery (6 dishes)
         ===================================================================== */}
      <section id="menu" data-laam-gallery data-topas-bg="#1A2948" data-topas-skew className="relative isolate overflow-hidden bg-navy">
        <div
          data-laam-gallery-pin
          className="flex min-h-[100svh] flex-col justify-center overflow-hidden py-16 lg:py-0"
        >
          <div className="relative z-10 mx-auto w-full max-w-[84rem] px-4 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p
                  data-topas-label
                  className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand"
                >
                  6 favorites
                </p>
                <h2
                  data-laam-split
                  data-topas-slide="left"
                  className="mt-2 font-poster text-5xl font-extrabold uppercase leading-[0.9] text-laam-cream sm:text-7xl"
                >
                  Our Short Menu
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
                  data-topas-tilt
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
                      className="absolute start-4 top-3 font-poster text-5xl font-extrabold text-laam-cream/40 tabular-nums"
                    >
                      0{idx + 1}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep via-navy-deep/70 to-transparent p-5 pt-20">
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-laam-sand">
                        {categoryName(item.category)}
                      </p>
                      <h3 className="mt-1 font-poster text-3xl font-extrabold uppercase leading-none text-laam-cream">
                        {productName(item)}
                      </h3>
                      <p className="mt-1.5 text-sm font-bold text-laam-sand tabular-nums">
                        {formatMoney(Number(item.price))}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}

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

      {/* Scalloped Wave: Navy -> Warm Cream */}
      <EdgeWave top="#1A2948" bottom="#F4ECE0" />

      {/* =====================================================================
          05 — DUO SPLIT-WIPE MOMENT (Warm Cream #F4ECE0)
         ===================================================================== */}
      <section className="relative isolate overflow-hidden overflow-x-hidden bg-laam-cream px-4 py-20 text-navy sm:px-8 sm:py-28">
        {/* Kinetic background word */}
        <div
          aria-hidden
          data-topas-kinetic="left"
          data-topas-amount="16"
          className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden"
        >
          <span className="block whitespace-nowrap font-poster text-[clamp(6rem,20vw,16rem)] font-extrabold uppercase leading-none text-navy/[0.05] select-none">
            GOOD&nbsp;FOOD&nbsp;·&nbsp;GOOD&nbsp;FOOD&nbsp;·&nbsp;GOOD&nbsp;FOOD&nbsp;·
          </span>
        </div>

        <BrandDoodles variant="cream" />
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <h2
              data-laam-split
              data-laam-jelly-color="#9f7c4e"
              data-topas-slide="left"
              className="font-poster text-5xl font-extrabold uppercase leading-[0.9] text-navy sm:text-8xl"
            >
              Good food, good company.
            </h2>
            <p
              data-laam-wipe
              className="mx-auto mt-3 font-display text-2xl italic text-navy/70 sm:text-3xl"
            >
              Warm bread, happy table.
            </p>
          </div>

          <div data-laam-duo className="mt-12 overflow-x-hidden sm:mt-16">
            <div data-laam-duo-pin className="duo-stage">
              <div className="duo-layer">
                <SafeImage
                  src="/brand/hero.png"
                  alt="LAAM fresh spread"
                  sizes="(max-width: 1024px) 100vw, 960px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/70 via-transparent to-transparent" />
              </div>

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

              <span data-laam-duo-divider aria-hidden className="duo-divider" />
            </div>
          </div>

          <svg
            aria-hidden
            viewBox="0 0 600 60"
            className="mx-auto mt-10 h-10 w-full max-w-md text-gold-dark"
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
        </div>
      </section>

      {/* Scalloped Wave: Cream -> Deep Slate Navy */}
      <EdgeWave top="#F4ECE0" bottom="#14223D" flip />

      {/* =====================================================================
          06 — VISIT & HOURS (#visit)
         ===================================================================== */}
      <section id="visit" data-topas-bg="#14223D" data-topas-section className="relative isolate overflow-hidden bg-slate-navy text-laam-cream">
        {/* Kinetic background text */}
        <div
          aria-hidden
          data-topas-kinetic="right"
          data-topas-amount="10"
          className="pointer-events-none absolute inset-x-0 top-6 overflow-hidden"
        >
          <span className="block whitespace-nowrap font-poster text-[clamp(5rem,15vw,11rem)] font-extrabold uppercase leading-none text-laam-sand/[0.055] select-none">
            VISIT&nbsp;US&nbsp;·&nbsp;VISIT&nbsp;US&nbsp;·&nbsp;VISIT&nbsp;US&nbsp;·&nbsp;VISIT&nbsp;US&nbsp;·
          </span>
        </div>

        <div className="relative mx-auto grid max-w-[84rem] items-center gap-12 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-2">
          <div className="relative z-10">
            <p
              data-topas-label
              className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand"
            >
              <MapPin className="h-4 w-4" />
              {dict.contact.addressTitle}
            </p>
            <h2
              data-laam-split
              data-topas-slide="left"
              className="mt-2 font-poster text-5xl font-extrabold uppercase leading-[0.92] text-laam-cream sm:text-7xl"
            >
              Find Us in Plaine Verte
            </h2>
            <p className="mt-4 text-base text-laam-cream/75">{dict.contact.addressValue}</p>

            {/* Simple 2-line opening hours */}
            <div className="mt-8 space-y-3 border-y border-laam-sand/20 py-5">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-laam-sand">
                <Clock className="h-3.5 w-3.5" aria-hidden />
                {dict.contact.hoursTitle}
              </p>
              <div className="flex items-baseline justify-between gap-4 font-poster text-2xl font-extrabold uppercase tracking-[0.02em] sm:text-3xl">
                <span className="text-laam-cream/70">Sat – Thu</span>
                <span className="tabular-nums">10:00 → 22:00</span>
              </div>
              <div className="flex items-baseline justify-between gap-4 font-poster text-2xl font-extrabold uppercase tracking-[0.02em] sm:text-3xl">
                <span className="text-laam-cream/70">Fri</span>
                <span className="tabular-nums">14:00 → 22:00</span>
              </div>
            </div>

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
                href={whatsAppHref}
                target="_blank"
                rel="noreferrer"
                data-magnetic=""
                className="inline-flex items-center gap-2 rounded-full border border-laam-sand/55 px-5 py-2.5 text-sm font-bold text-laam-cream transition hover:bg-laam-sand hover:text-navy-deep"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <a
                href={`tel:${(process.env.NEXT_PUBLIC_BUSINESS_PHONE?.trim() || "+23057862535").replace(/[^+0-9]/g, "")}`}
                data-magnetic=""
                className="inline-flex items-center gap-2 rounded-full border border-laam-sand/55 px-5 py-2.5 text-sm font-bold text-laam-cream transition hover:bg-laam-sand hover:text-navy-deep"
              >
                <Phone className="h-4 w-4" />
                <span dir="ltr">{process.env.NEXT_PUBLIC_BUSINESS_PHONE?.trim() || "+230 5786 2535"}</span>
              </a>
            </div>
          </div>

          <div className="relative z-10 overflow-hidden rounded-[2rem] border-2 border-laam-sand/50 bg-navy shadow-[0_36px_80px_-28px_rgba(4,8,18,0.9)]" data-topas-iris>
            <div className="relative min-h-[22rem] sm:min-h-[27rem]">
              <iframe
                title={dict.contact.mapTitle}
                src="https://www.google.com/maps?q=Plaine%20Verte%2C%20Port%20Louis%2C%20Mauritius&output=embed"
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Scalloped Wave: Deep Slate Navy -> Shop Navy Footer */}
      <EdgeWave top="#14223D" bottom="#1A2948" flip />
    </div>
  );
}
