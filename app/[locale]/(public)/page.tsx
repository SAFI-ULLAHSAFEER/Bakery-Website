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
            <HeroMedallion />
          </div>

          {/* Orbiting dish medallions */}
          <div
            aria-hidden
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
        <div className="relative z-10 mx-auto grid w-full max-w-[84rem] items-end gap-5 sm:grid-cols-3">
          <p className="lite-rise max-w-xs font-poster text-xl font-bold uppercase leading-[1.05] tracking-[0.02em] text-laam-cream sm:text-2xl">
            Fresh wraps &amp; falafel, rolled daily.
          </p>

          <div aria-hidden className="lite-rise mx-auto hidden flex-col items-center gap-1.5 sm:flex" style={delay(220)}>
            <span className="text-[9px] font-extrabold uppercase tracking-[0.38em] text-laam-sand/80">
              Scroll
            </span>
            <div className="scroll-indicator-line">
              <span className="scroll-indicator-dot" />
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

      {/* Crossed marquee ribbons (pure CSS marquee) */}
      <div className="laam-ribbon-wrap" dir="ltr" data-depth="12" data-depth-rot="1.1">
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
          02 — SHORT MENU (#menu)
         ===================================================================== */}
      <section id="menu" className="relative isolate overflow-hidden bg-navy px-4 py-20 sm:px-8 sm:py-28">
        <div aria-hidden className="hero-kinetic hero-kinetic--left top-2 -z-10" data-parallax="80">
          <span className="text-[clamp(5rem,15vw,11rem)] font-extrabold tracking-[0.04em] text-laam-cream/[0.04]">
            SHORT&nbsp;MENU&nbsp;·&nbsp;SHORT&nbsp;MENU&nbsp;·&nbsp;SHORT&nbsp;MENU&nbsp;·
          </span>
        </div>
        <BrandDoodles variant="navy" />

        <div className="relative mx-auto max-w-[84rem]">
          <div className="flex flex-wrap items-end justify-between gap-4" data-reveal="flip">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">6 favorites</p>
              <h2 className="mt-2 font-poster text-5xl font-extrabold uppercase leading-[0.9] text-laam-cream sm:text-7xl">
                Our Short Menu
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-laam-cream/65">
              Six favourites, made fresh to order. No long list — just the good stuff.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {dishes.map((dish, index) => (
              <article
                key={dish.id}
                data-reveal
                data-product-id={dish.id}
                data-tilt3d="7"
                style={delay(index * 80)}
                className="menu-card group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-laam-sand/25 bg-navy-deep/70 shadow-[0_28px_60px_-36px_rgba(4,8,18,0.95)] hover:border-laam-sand/60"
              >
                <Link
                  href={`/${locale}/menu/${dish.slug}`}
                  aria-label={dish.name}
                  className="relative block aspect-[4/3] overflow-hidden bg-navy-light"
                >
                  <SafeImage
                    src={dish.image}
                    alt={dish.name}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="transition duration-700 group-hover:scale-105"
                  />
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
                  <h3 className="mt-1 font-poster text-3xl font-extrabold uppercase leading-none text-laam-cream">
                    <Link href={`/${locale}/menu/${dish.slug}`} className="transition hover:text-laam-sand">
                      {dish.name}
                    </Link>
                  </h3>
                  {dish.desc ? (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-laam-cream/65">{dish.desc}</p>
                  ) : null}

                  <div className="mt-5 flex items-center justify-between gap-3">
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
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-3" data-reveal>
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
          03 — STORY (#story)
         ===================================================================== */}
      <section id="story" className="relative isolate overflow-hidden bg-navy px-4 py-20 sm:px-8 sm:py-28">
        <BrandDoodles variant="navy" />

        <div className="relative mx-auto grid max-w-[84rem] items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div data-reveal="left" data-depth="6">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">
              {dict.home.buildKicker}
            </p>
            <h2 className="mt-3 font-poster text-5xl font-extrabold uppercase leading-[0.92] text-laam-cream sm:text-7xl">
              Simple. Fresh. Rolled.
            </h2>
            <p className="mt-6 max-w-lg font-display text-xl leading-relaxed text-laam-cream/80 sm:text-2xl">
              Warm stone-oven khubz, slow-roasted shawarma, and crispy golden falafel made fresh every
              morning. Short menu, real spices, zero shortcuts.
            </p>

            <ol className="mt-8 max-w-md border-t border-laam-sand/20">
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

          <div data-reveal style={delay(140)} data-depth="9">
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
      </section>

      <EdgeWave top="#1A2948" bottom="#14223D" />

      {/* =====================================================================
          04 — VISIT & HOURS (#visit)
         ===================================================================== */}
      <section id="visit" className="relative isolate overflow-hidden bg-slate-navy text-laam-cream">
        <div aria-hidden className="hero-kinetic hero-kinetic--right top-6 -z-10" data-parallax="80">
          <span className="text-[clamp(5rem,15vw,11rem)] font-extrabold tracking-[0.04em] text-laam-sand/[0.055]">
            VISIT&nbsp;US&nbsp;·&nbsp;VISIT&nbsp;US&nbsp;·&nbsp;VISIT&nbsp;US&nbsp;·&nbsp;VISIT&nbsp;US&nbsp;·
          </span>
        </div>

        <div className="relative mx-auto grid max-w-[84rem] items-center gap-12 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-2">
          <div className="relative z-10" data-reveal="left">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-laam-sand">
              <MapPin className="h-4 w-4" />
              {dict.contact.addressTitle}
            </p>
            <h2 className="mt-2 font-poster text-5xl font-extrabold uppercase leading-[0.92] text-laam-cream sm:text-7xl">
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
                data-magnet="6"
                className="inline-flex items-center gap-2 rounded-full bg-laam-cream px-5 py-2.5 font-poster text-base font-extrabold uppercase tracking-[0.04em] text-navy transition hover:-translate-y-0.5 hover:bg-laam-sand"
              >
                {dict.home.directions}
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-laam-sand/55 px-5 py-2.5 text-sm font-bold text-laam-cream transition hover:bg-laam-sand hover:text-navy-deep"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <a
                href={`tel:${(process.env.NEXT_PUBLIC_BUSINESS_PHONE?.trim() || "+23057862535").replace(/[^+0-9]/g, "")}`}
                className="inline-flex items-center gap-2 rounded-full border border-laam-sand/55 px-5 py-2.5 text-sm font-bold text-laam-cream transition hover:bg-laam-sand hover:text-navy-deep"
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
    </div>
  );
}
