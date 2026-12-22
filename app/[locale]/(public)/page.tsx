import type { CSSProperties } from "react";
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
import { HeroMedallion } from "@/components/site/hero-medallion";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { OpenStatus } from "@/components/site/open-status";
import { ShawarmaStack } from "@/components/site/shawarma-assembly";
import { TopasHomeMotion } from "@/components/site/topas-home-motion";
import { FloatingIngredientsClient as FloatingIngredients } from "@/components/site/scene-clients";

export const dynamic = "force-dynamic";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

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

  const pick = (en: string, fr: string, ar: string) => (locale === "fr" ? fr : locale === "ar" ? ar : en);

  const dishes = featured.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: pick(product.nameEn, product.nameFr, product.nameAr),
    desc: pick(product.descEn ?? "", product.descFr ?? "", product.descAr ?? ""),
    price: Number(product.price),
    image: product.image,
    categoryName: pick(product.category.nameEn, product.category.nameFr, product.category.nameAr),
  }));

  const ribbonA = ["Shawarma", "Falafel", "Khubz", "Karak Tea", "Fresh Daily"];
  const ribbonB = ["Plaine Verte", "Port Louis", "Made Fresh"];

  const storySteps = [dict.home.buildStep1, dict.home.buildStep2, dict.home.buildStep6];
  const buildSteps = [
    dict.home.buildStep1,
    dict.home.buildStep2,
    dict.home.buildStep3,
    dict.home.buildStep4,
    dict.home.buildStep5,
    dict.home.buildStep6,
  ];

  const spinLabel = pick("Spin", "Tourner", "دوّر");
  const viewLabel = pick("View", "Voir", "عرض");

  const whatsAppHref = buildWhatsAppLink("Hello LAAM! I would like to place an order.");

  return (
    <div id="top" data-laam-home className="overflow-x-clip bg-navy text-laam-cream">

      {/* =====================================================================
          01 — HERO
         ===================================================================== */}
      <section
        data-laam-hero
        className="relative isolate flex min-h-[100svh] flex-col justify-between overflow-hidden bg-navy px-4 pb-8 pt-24 sm:px-8 sm:pt-28"
      >
        {/* Radial glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_62%_55%_at_50%_46%,rgba(216,192,160,0.16),transparent_70%)]"
        />

        {/* Floating food ingredients — click the hero to scatter them */}
        <FloatingIngredients />

        {/* Drifting background words */}
        <div aria-hidden className="hero-kinetic hero-kinetic--left top-1/2 -z-10 -translate-y-1/2" data-parallax="70">
          <span className="text-[clamp(10rem,42vw,36rem)] font-extrabold tracking-[-0.04em] text-laam-cream/[0.045]">
            SHAWARMA&nbsp;&nbsp;FALAFEL
          </span>
        </div>
        <div aria-hidden className="hero-kinetic hero-kinetic--right bottom-[15%] -z-10" data-parallax="44">
          <span className="text-[clamp(6rem,22vw,18rem)] font-extrabold tracking-[0.08em] text-laam-sand/[0.055]">
            LAAM&nbsp;·&nbsp;LAAM&nbsp;·&nbsp;LAAM&nbsp;·&nbsp;LAAM&nbsp;·
          </span>
        </div>

        {/* Spinning circular badge */}
        <div className="absolute end-6 top-20 z-30 hidden md:block" aria-hidden data-depth="46" data-depth-rot="-8">
          <SpinBadge text="LAAM · SHAWARMA & FALAFEL · PORT LOUIS ·" size={148} />
        </div>

        <div className="relative mx-auto my-auto flex w-full max-w-[84rem] flex-col items-center justify-center py-6 sm:py-10">
          <h1
            aria-label="LAAM"
            data-depth="18"
            data-depth-rot="7"
            data-scroll-out="0.14"
            className="hero-title pointer-events-auto select-none text-center font-poster text-[clamp(7.5rem,28vw,23rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.02em] text-laam-cream"
          >
            {["L", "A", "A", "M"].map((letter, index) => (
              <span
                key={index}
                aria-hidden
                className="hero-letter"
                style={{ "--i": index } as CSSProperties}
              >
                {letter}
              </span>
            ))}
          </h1>

          <div
            className="relative z-10 mx-auto -mt-[clamp(3.5rem,13vw,12.4rem)] w-fit"
            data-depth="28"
            data-depth-rot="9"
            data-scroll-out="0.26"
          >
            <div data-hero-medallion data-cursor-label={spinLabel} className="relative">
              <HeroMedallion />
            </div>
          </div>

          {/* Orbiting dish medallions */}
          <div
            aria-hidden
            data-orbit-layer
            className="hero-orbit-layer pointer-events-none absolute inset-0"
            data-depth="40"
            data-depth-rot="5"
            data-scroll-out="0.36"
          >
            <div className="orbit-a absolute start-[4%] top-[12%] hidden h-24 w-24 overflow-hidden rounded-full border-2 border-laam-sand/85 bg-navy shadow-[0_20px_40px_-18px_rgba(6,10,22,0.9)] md:block lg:h-28 lg:w-28">
              <SafeImage src="/brand/products/chicken-shawarma.webp" alt="" sizes="112px" />
            </div>
            <div className="orbit-b absolute end-[5%] top-[18%] hidden h-20 w-20 overflow-hidden rounded-full border-2 border-laam-sand/85 bg-navy shadow-[0_20px_40px_-18px_rgba(6,10,22,0.9)] md:block lg:h-24 lg:w-24">
              <SafeImage src="/brand/products/falafel-wrap.webp" alt="" sizes="96px" />
            </div>
            <div className="orbit-c absolute bottom-[10%] start-[10%] hidden h-20 w-20 overflow-hidden rounded-full border-2 border-laam-sand/80 bg-navy shadow-[0_20px_40px_-18px_rgba(6,10,22,0.9)] md:block lg:h-24 lg:w-24">
              <SafeImage src="/brand/products/khubz-yemeni.webp" alt="" sizes="96px" />
            </div>
            <div className="orbit-d absolute bottom-[12%] end-[8%] hidden h-24 w-24 overflow-hidden rounded-full border-2 border-laam-sand/80 bg-navy shadow-[0_20px_40px_-18px_rgba(6,10,22,0.9)] md:block lg:h-28 lg:w-28">
              <SafeImage src="/brand/products/karak-tea.webp" alt="" sizes="112px" />
            </div>
          </div>
        </div>

        {/* Bottom hero row */}
        <div
          data-hero-bottom
          className="relative z-10 mx-auto grid w-full max-w-[84rem] items-end gap-5 sm:grid-cols-3"
        >
          <p className="lite-rise max-w-xs font-poster text-xl font-bold uppercase leading-[1.05] tracking-[0.02em] text-laam-cream sm:text-2xl">
            Fresh wraps &amp; falafel, rolled daily.
          </p>

          <div className="lite-rise flex flex-col items-center gap-3" style={delay(220)}>
            <OpenStatus
              labels={{
                openNow: dict.home.openNow,
                closedNow: dict.home.closedNow,
                closesIn: dict.home.closesIn,
                opensIn: dict.home.opensIn,
              }}
            />
            <div aria-hidden className="hidden flex-col items-center gap-1.5 sm:flex">
              <span className="text-[9px] font-extrabold uppercase tracking-[0.38em] text-laam-sand/80">
                Scroll
              </span>
              <div className="scroll-indicator-line">
                <span className="scroll-indicator-dot" />
              </div>
            </div>
          </div>

          <div className="lite-rise flex justify-start sm:justify-end" style={delay(300)}>
            <Link
              href={`/${locale}/menu`}
              data-magnet="8"
              className="inline-flex items-center gap-2 rounded-full bg-laam-sand px-6 py-3 font-poster text-lg font-extrabold uppercase tracking-[0.05em] text-navy-deep shadow-[0_14px_30px_-14px_rgba(6,10,22,0.8)] transition hover:-translate-y-0.5 hover:bg-laam-cream"
            >
              {dict.nav.orderNow}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Crossed marquee ribbons — GSAP-driven with scroll-velocity boost */}
      <div className="laam-ribbon-wrap" dir="ltr" data-depth="12" data-depth-rot="1.1">
        <div className="laam-ribbon laam-ribbon-sand">
          <div className="laam-ribbon-track" data-laam-marquee data-marquee-speed="95">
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
          <div
            className="laam-ribbon-track laam-ribbon-track--rev"
            data-laam-marquee
            data-marquee-speed="78"
            data-marquee-dir="reverse"
          >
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
          02 — BUILD SEQUENCE (#build, pinned scroll-scrub)
         ===================================================================== */}
      <section id="build" className="relative isolate overflow-hidden bg-navy-deep text-laam-cream">
        <div
          aria-hidden
          className="hero-kinetic hero-kinetic--right top-1/2 -z-10 -translate-y-1/2"
          data-parallax="60"
        >
          <span className="text-[clamp(7rem,24vw,20rem)] font-extrabold tracking-[0.02em] text-laam-cream/[0.035]">
            YALLA&nbsp;·&nbsp;YALLA&nbsp;·&nbsp;YALLA&nbsp;·
          </span>
        </div>

        <div data-build-pin className="relative flex min-h-[100svh] items-center overflow-hidden px-4 py-16 sm:px-8 sm:py-20">
          <div className="relative mx-auto grid w-full max-w-[84rem] grid-cols-1 items-center gap-x-12 gap-y-3 sm:gap-y-5 lg:grid-cols-[1fr_1.05fr] lg:grid-rows-[auto_1fr]">
            <div className="lg:col-start-1 lg:row-start-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">
                {dict.home.buildKicker}
              </p>
              <h2
                data-split-lines
                className="mt-2 font-poster text-[clamp(2.1rem,7vw,4.75rem)] font-extrabold uppercase leading-[0.92] text-laam-cream"
              >
                {dict.home.buildTitle}
              </h2>
              <p className="mt-3 hidden max-w-md text-sm leading-relaxed text-laam-cream/65 lg:block">
                {dict.home.buildText}
              </p>
            </div>

            <div
              data-build-stage
              className="laam-build-stage mx-auto w-full max-w-[19rem] sm:max-w-[26rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-[34rem]"
            >
              <ShawarmaStack />
            </div>

            <div className="lg:col-start-1 lg:row-start-2">
              <ol className="w-full max-w-md" data-build-steps>
                {buildSteps.map((step, i) => (
                  <li key={step} data-build-step className="laam-build-step">
                    <span className="laam-build-num">0{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-3 w-full max-w-md sm:mt-5">
                <div className="laam-build-progress">
                  <span data-build-bar className="laam-build-progress-fill" />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 sm:mt-4">
                  <span
                    data-build-ready
                    className="inline-flex items-center gap-2 rounded-full bg-laam-sand px-4 py-1.5 font-poster text-sm font-extrabold uppercase tracking-[0.06em] text-navy-deep shadow-[0_14px_30px_-14px_rgba(6,10,22,0.8)]"
                  >
                    {dict.home.buildReady}
                    <span aria-hidden>✦</span>
                  </span>
                  <Link
                    href={`/${locale}/order`}
                    data-magnet="8"
                    className="inline-flex items-center gap-2 rounded-full border border-laam-sand/55 px-5 py-2 text-sm font-bold text-laam-cream transition hover:bg-laam-sand hover:text-navy-deep"
                  >
                    {dict.home.buildCta}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          03 — SHORT MENU (#menu, pinned horizontal gallery on desktop)
         ===================================================================== */}
      <section id="menu" className="relative isolate overflow-hidden bg-navy">
        <div aria-hidden className="hero-kinetic hero-kinetic--left top-16 -z-10" data-parallax="80">
          <span className="text-[clamp(5rem,15vw,11rem)] font-extrabold tracking-[0.04em] text-laam-cream/[0.04]">
            SHORT&nbsp;MENU&nbsp;·&nbsp;SHORT&nbsp;MENU&nbsp;·&nbsp;SHORT&nbsp;MENU&nbsp;·
          </span>
        </div>
        <BrandDoodles variant="navy" />

        <div data-gallery-pin className="relative flex min-h-[100svh] flex-col justify-center">
          <div className="relative mx-auto w-full max-w-[84rem] px-4 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">6 favorites</p>
                <h2
                  data-split-lines
                  className="mt-2 font-poster text-5xl font-extrabold uppercase leading-[0.9] text-laam-cream sm:text-7xl"
                >
                  Our Short Menu
                </h2>
              </div>
              <p className="max-w-xs text-sm leading-relaxed text-laam-cream/65">
                Six favourites, made fresh to order. No long list — just the good stuff.
              </p>
            </div>
          </div>

          <div data-gallery-viewport className="laam-gallery-viewport relative mt-8 w-full sm:mt-10">
            <div data-gallery-track className="laam-gallery-track">
              {dishes.map((dish, index) => (
                <div key={dish.id} data-gallery-card className="laam-gallery-card">
                  <article
                    data-product-id={dish.id}
                    data-tilt3d="7"
                    data-cursor-label={viewLabel}
                    className="menu-card group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-laam-sand/25 bg-navy-deep/70 shadow-[0_28px_60px_-36px_rgba(4,8,18,0.95)] hover:border-laam-sand/60"
                  >
                    <Link
                      href={`/${locale}/menu/${dish.slug}`}
                      aria-label={dish.name}
                      className="relative block aspect-[4/3] overflow-hidden bg-navy-light"
                    >
                      <span data-gallery-img className="absolute inset-0 block">
                        <SafeImage
                          src={dish.image}
                          alt={dish.name}
                          sizes="(max-width: 768px) 82vw, 34vw"
                          className="scale-[1.09] transition duration-700 group-hover:scale-[1.14]"
                        />
                      </span>
                      <span
                        aria-hidden
                        className="absolute start-4 top-3 font-poster text-5xl font-extrabold text-laam-cream/50 tabular-nums [text-shadow:0_2px_16px_rgba(6,10,22,0.55)]"
                      >
                        0{index + 1}
                      </span>
                      <span className="absolute end-4 top-4 rounded-full bg-laam-sand px-3 py-1 text-xs font-extrabold text-navy-deep tabular-nums shadow-[0_10px_24px_-12px_rgba(6,10,22,0.8)]">
                        {formatMoney(dish.price)}
                      </span>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-laam-sand">
                        {dish.categoryName}
                      </p>
                      <div className="mt-1 overflow-hidden">
                        <h3
                          data-gallery-title
                          className="font-poster text-3xl font-extrabold uppercase leading-none text-laam-cream"
                        >
                          <Link href={`/${locale}/menu/${dish.slug}`} className="transition hover:text-laam-sand">
                            {dish.name}
                          </Link>
                        </h3>
                      </div>
                      {dish.desc ? (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-laam-cream/65">{dish.desc}</p>
                      ) : null}

                      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                        <AddToCartButton
                          product={{ id: dish.id, name: dish.name, price: dish.price, image: dish.image }}
                          label={dict.common.addToCart}
                          compact
                        />
                        <Link
                          href={`/${locale}/menu/${dish.slug}`}
                          className="text-xs font-bold uppercase tracking-[0.16em] text-laam-cream/70 transition hover:text-laam-sand"
                        >
                          {dict.common.details} →
                        </Link>
                      </div>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>

          <div
            data-gallery-cta
            className="relative mx-auto mt-10 flex w-full max-w-[84rem] flex-wrap items-center justify-center gap-3 px-4 sm:px-8"
          >
            <Link
              href={`/${locale}/order`}
              data-magnet="8"
              className="inline-flex items-center gap-2 rounded-full bg-laam-sand px-7 py-3 font-poster text-lg font-extrabold uppercase tracking-[0.05em] text-navy-deep shadow-[0_14px_30px_-14px_rgba(6,10,22,0.8)] transition hover:-translate-y-0.5 hover:bg-laam-cream"
            >
              {dict.nav.orderNow}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          04 — STORY (#story)
         ===================================================================== */}
      <section id="story" className="relative isolate overflow-hidden bg-navy px-4 py-20 sm:px-8 sm:py-28">
        <BrandDoodles variant="navy" />

        <div className="relative mx-auto grid max-w-[84rem] items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div data-depth="6">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">
              {dict.home.buildKicker}
            </p>
            <h2
              data-split-lines
              className="mt-3 font-poster text-5xl font-extrabold uppercase leading-[0.92] text-laam-cream sm:text-7xl"
            >
              Simple. Fresh. Rolled.
            </h2>
            <p
              data-laam-words
              className="mt-6 max-w-lg font-display text-xl leading-relaxed text-laam-cream/85 sm:text-2xl"
            >
              Warm stone-oven khubz, slow-roasted shawarma, and crispy golden falafel made fresh every
              morning. Short menu, real spices, zero shortcuts.
            </p>

            <ol data-laam-stagger className="mt-8 max-w-md border-t border-laam-sand/20">
              {storySteps.map((step, i) => (
                <li
                  key={step}
                  className="flex items-center gap-4 border-b border-dashed border-laam-sand/20 py-3.5"
                >
                  <span className="min-w-8 font-poster text-lg font-extrabold text-laam-sand tabular-nums">
                    0{i + 1}
                  </span>
                  <span className="text-base font-semibold text-laam-cream/90">{step}</span>
                </li>
              ))}
            </ol>

            <p className="mt-7 font-display text-2xl font-semibold italic text-laam-sand sm:text-3xl">
              One wrap is never enough.
            </p>
          </div>

          <div className="relative" data-depth="9">
            <div data-laam-stamp className="will-change-transform">
              <article className="stamp-card-outer" data-tilt3d="7">
                <div className="stamp-card-frame">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
                    <SafeImage
                      src="/brand/hero.png"
                      alt="LAAM fresh spread"
                      sizes="(max-width: 1024px) 100vw, 520px"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-deep/70 to-transparent" />
                  </div>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                    <p className="font-poster text-2xl font-extrabold uppercase tracking-[0.06em] text-navy">
                      Fresh daily · Halal
                    </p>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-dark">
                      Plaine Verte · Port Louis
                    </p>
                  </div>
                </div>
                <span aria-hidden className="tilt-glare" />
              </article>
            </div>
          </div>
        </div>
      </section>

      <EdgeWave top="#1A2948" bottom="#14223D" />

      {/* =====================================================================
          05 — VISIT & HOURS (#visit)
         ===================================================================== */}
      <section id="visit" className="relative isolate overflow-hidden bg-slate-navy text-laam-cream">
        <div aria-hidden className="hero-kinetic hero-kinetic--right top-6 -z-10" data-parallax="80">
          <span className="text-[clamp(5rem,15vw,11rem)] font-extrabold tracking-[0.04em] text-laam-sand/[0.055]">
            VISIT&nbsp;US&nbsp;·&nbsp;VISIT&nbsp;US&nbsp;·&nbsp;VISIT&nbsp;US&nbsp;·&nbsp;VISIT&nbsp;US&nbsp;·
          </span>
        </div>

        <div className="relative mx-auto grid max-w-[84rem] items-center gap-12 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-2">
          <div className="relative z-10" data-reveal="left">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">
                  <MapPin className="h-4 w-4" />
                  {dict.contact.addressTitle}
                </p>
                <h2
                  data-split-lines
                  className="mt-2 font-poster text-5xl font-extrabold uppercase leading-[0.92] text-laam-cream sm:text-7xl"
                >
                  Find Us in Plaine Verte
                </h2>
              </div>
              <div data-laam-disc className="hidden shrink-0 lg:block" aria-hidden>
                <SpinBadge text="LAAM · PLAINE VERTE · PORT LOUIS ·" size={118} />
              </div>
            </div>
            <p className="mt-4 text-base text-laam-cream/75">{dict.contact.addressValue}</p>

            {/* Simple 2-line opening hours */}
            <div className="mt-8 space-y-3 border-y border-laam-sand/20 py-5">
              <p
                data-hours-row
                className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-laam-sand"
              >
                <Clock className="h-3.5 w-3.5" aria-hidden />
                {dict.contact.hoursTitle}
              </p>
              <div
                data-hours-row
                className="flex items-baseline justify-between gap-4 font-poster text-2xl font-extrabold uppercase tracking-[0.02em] sm:text-3xl"
              >
                <span className="text-laam-cream/70">Sat – Thu</span>
                <span className="tabular-nums">10:00 → 22:00</span>
              </div>
              <div
                data-hours-row
                className="flex items-baseline justify-between gap-4 font-poster text-2xl font-extrabold uppercase tracking-[0.02em] sm:text-3xl"
              >
                <span className="text-laam-cream/70">Fri</span>
                <span className="tabular-nums">14:00 → 22:00</span>
              </div>
            </div>

            <div data-laam-stagger className="mt-8 flex flex-wrap gap-3">
              <a
                href="https://www.google.com/maps?q=Plaine+Verte,+Port+Louis,+Mauritius"
                target="_blank"
                rel="noreferrer"
                data-magnet="6"
                className="inline-flex items-center gap-2 rounded-full bg-laam-cream px-5 py-2.5 font-poster text-base font-extrabold uppercase tracking-[0.04em] text-navy transition-colors hover:bg-laam-sand"
              >
                {dict.home.directions}
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-laam-sand/55 px-5 py-2.5 text-sm font-bold text-laam-cream transition-colors hover:bg-laam-sand hover:text-navy-deep"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <a
                href={`tel:${(process.env.NEXT_PUBLIC_BUSINESS_PHONE?.trim() || "+23057862535").replace(/[^+0-9]/g, "")}`}
                className="inline-flex items-center gap-2 rounded-full border border-laam-sand/55 px-5 py-2.5 text-sm font-bold text-laam-cream transition-colors hover:bg-laam-sand hover:text-navy-deep"
              >
                <Phone className="h-4 w-4" />
                <span dir="ltr">{process.env.NEXT_PUBLIC_BUSINESS_PHONE?.trim() || "+230 5786 2535"}</span>
              </a>
            </div>
          </div>

          <div
            data-reveal="right"
            data-tilt3d="5"
            style={delay(140)}
            className="relative z-10 overflow-hidden rounded-[2rem] border-2 border-laam-sand/50 bg-navy shadow-[0_36px_80px_-28px_rgba(4,8,18,0.9)]"
          >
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

      <EdgeWave top="#14223D" bottom="#1A2948" flip />

      <TopasHomeMotion />
    </div>
  );
}
