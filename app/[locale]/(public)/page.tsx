import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BadgePercent, Cake, Coffee, QrCode, Sparkles, Star, Timer } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { ProductCard } from "@/components/site/product-card";
import { SafeImage } from "@/components/site/safe-image";
import { StampRow } from "@/components/site/stamp-row";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const [featured, categories, coupons, branch] = await Promise.all([
    prisma.product.findMany({
      where: { isFeatured: true, isAvailable: true },
      include: { category: true },
      orderBy: { sortOrder: "asc" },
      take: 8,
    }),
    prisma.menuCategory.findMany({
      where: { isActive: true },
      include: { _count: { select: { products: true } } },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.coupon.findMany({
      where: { isActive: true, validTo: { gt: new Date() } },
      orderBy: { validTo: "asc" },
      take: 3,
    }),
    prisma.branch.findFirst({ where: { isActive: true }, orderBy: { code: "asc" } }),
  ]);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-grain" />
        <div className="container-page grid items-center gap-12 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:py-24">
          <div className="animate-float-in">
            <p className="eyebrow">{dict.home.eyebrow}</p>
            <h1 className="mt-5 max-w-xl font-display text-[2.6rem] font-semibold leading-[1.03] tracking-tight sm:text-6xl">
              {dict.home.title}
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-ink/65">{dict.home.subtitle}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href={`/${locale}/order`} size="lg">
                {dict.home.ctaOrder} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </ButtonLink>
              <ButtonLink href={`/${locale}/loyalty`} variant="outline" size="lg">
                {dict.home.ctaLoyalty}
              </ButtonLink>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink/55">
              <span className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-saffron text-saffron" /> Fresh from the stone oven
              </span>
              <span className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-pomegranate" /> 10:00 – 22:00 daily
              </span>
              <span className="flex items-center gap-2">
                <Coffee className="h-4 w-4 text-olive" /> Free delivery over Rs 500
              </span>
            </div>
          </div>

          <div className="relative animate-float-in-delay">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] border border-white/60 bg-sand shadow-[var(--shadow-soft)]">
              <SafeImage src="/brand/hero.jpg" alt="Bab-AlYemen shawarma and bakery spread" priority sizes="(max-width: 1024px) 100vw, 50vw" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent p-5 pt-16 text-cream">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">Plaine Verte · Port Louis</p>
                <p className="mt-1 font-display text-xl">Straight from the fire, every day.</p>
              </div>
            </div>

            <div className="absolute -bottom-6 -start-3 hidden w-64 rounded-2xl border border-ink/10 bg-cream/95 p-4 shadow-[var(--shadow-soft)] backdrop-blur sm:block">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">{dict.portal.stamps}</p>
                <Badge tone="gold">7 / 10</Badge>
              </div>
              <div className="mt-3">
                <StampRow stamps={7} size="sm" />
              </div>
              <p className="mt-3 text-xs text-ink/55">3 more visits to your free bread.</p>
            </div>

            <div className="absolute -end-2 -top-5 rotate-3 rounded-2xl bg-pomegranate px-4 py-3 text-cream shadow-[var(--shadow-soft)]">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cream/70">Welcome gift</p>
              <p className="font-display text-2xl font-semibold">10% off</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page">
        <div className="grid gap-3 rounded-3xl border border-ink/10 bg-white/60 p-4 shadow-[var(--shadow-card)] sm:grid-cols-3">
          {[
            { icon: QrCode, title: dict.home.step1Title, text: dict.home.step1Text },
            { icon: Sparkles, title: dict.home.step2Title, text: dict.home.step2Text },
            { icon: Cake, title: dict.home.step3Title, text: dict.home.step3Text },
          ].map((item) => (
            <div key={item.title} className="flex gap-3 rounded-2xl p-4 transition hover:bg-cream/80">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-saffron/15 text-[#7a530c]">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink/55">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{dict.nav.menu}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{dict.home.featuredTitle}</h2>
            <p className="mt-2 max-w-xl text-sm text-ink/55">{dict.home.featuredSubtitle}</p>
          </div>
          <Link href={`/${locale}/menu`} className="text-sm font-semibold text-pomegranate hover:underline">
            {dict.common.viewMenu} →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              locale={locale}
              addLabel={dict.common.addToCart}
              categoryName={locale === "fr" ? product.category.nameFr : locale === "ar" ? product.category.nameAr : product.category.nameEn}
            />
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/${locale}/menu#${category.slug}`}
              className="rounded-full border border-ink/10 bg-white/60 px-4 py-2 text-xs font-semibold text-ink/60 transition hover:border-saffron hover:text-ink"
            >
              {locale === "fr" ? category.nameFr : locale === "ar" ? category.nameAr : category.nameEn}
              <span className="ms-2 text-ink/30">{category._count.products}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page pt-20">
        <div className="overflow-hidden rounded-[2rem] bg-ink text-cream shadow-[var(--shadow-soft)]">
          <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-saffron">{dict.home.stripTitle}</p>
              <h2 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">{dict.home.howTitle}</h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-cream/60">{dict.home.howSubtitle}</p>
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {[dict.home.step1Title, dict.home.step2Title, dict.home.step3Title].map((step, index) => (
                  <div key={step} className="border-t border-cream/15 pt-4">
                    <p className="font-display text-2xl text-saffron">0{index + 1}</p>
                    <p className="mt-1 text-sm font-semibold">{step}</p>
                  </div>
                ))}
              </div>
              <div className="mt-9 flex flex-wrap gap-3">
                <ButtonLink href={`/${locale}/register`} variant="gold" size="lg">
                  {dict.nav.join}
                </ButtonLink>
                <ButtonLink href={`/${locale}/loyalty`} variant="ghost" size="lg" className="text-cream/80 hover:bg-cream/10 hover:text-cream">
                  {dict.loyalty.title}
                </ButtonLink>
              </div>
            </div>

            <div className="relative rounded-3xl border border-cream/10 bg-cream/5 p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cream/40">{dict.portal.title}</p>
                <span className="rounded-full bg-saffron px-3 py-1 text-[11px] font-bold text-ink">7 / 10</span>
              </div>
              <div className="mt-6">
                <StampRow stamps={7} size="lg" />
              </div>
              <div className="mt-7 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-cream/10 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cream/40">{dict.portal.points}</p>
                  <p className="mt-1 font-display text-3xl text-saffron">320</p>
                </div>
                <div className="rounded-2xl bg-cream/10 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cream/40">{dict.portal.rewards}</p>
                  <p className="mt-1 font-display text-3xl text-saffron">2</p>
                </div>
              </div>
              <p className="mt-5 text-xs leading-relaxed text-cream/50">{dict.loyalty.expiryNote}</p>
            </div>
          </div>
        </div>
      </section>

      {coupons.length > 0 ? (
        <section className="container-page pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{dict.nav.offers}</p>
              <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{dict.home.offersTitle}</h2>
              <p className="mt-2 max-w-xl text-sm text-ink/55">{dict.home.offersText}</p>
            </div>
            <Link href={`/${locale}/offers`} className="text-sm font-semibold text-pomegranate hover:underline">
              {dict.common.viewAll} →
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {coupons.map((coupon) => (
              <div key={coupon.id} className="group relative overflow-hidden rounded-2xl border border-ink/10 bg-white/70 p-6 shadow-[var(--shadow-card)]">
                <span className="absolute -end-8 -top-8 h-24 w-24 rounded-full bg-saffron/15 transition group-hover:scale-125" />
                <Badge tone="gold">
                  <BadgePercent className="h-3 w-3" />
                  {coupon.type === "PERCENT" ? `${Number(coupon.value)}% ${dict.offers.off}` : `${formatMoney(Number(coupon.value))} ${dict.offers.off}`}
                </Badge>
                <p className="mt-4 font-mono text-2xl font-bold tracking-wider">{coupon.code}</p>
                <p className="mt-2 text-xs text-ink/50">
                  {dict.offers.minSpend}: {formatMoney(Number(coupon.minSpend))} · {dict.offers.validUntil}{" "}
                  {new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" }).format(coupon.validTo)}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="container-page pt-20">
        <div className="grid overflow-hidden rounded-[2rem] border border-ink/10 bg-white/60 shadow-[var(--shadow-card)] lg:grid-cols-2">
          <div className="p-8 sm:p-12">
            <p className="eyebrow">{dict.nav.contact}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{dict.home.visitTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/60">{dict.home.visitText}</p>
            <dl className="mt-8 grid gap-4 text-sm">
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 text-ink/40">{dict.contact.addressTitle}</dt>
                <dd className="font-medium">{branch?.address ?? "Plaine Verte, Port Louis, Mauritius"}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 text-ink/40">{dict.contact.hoursTitle}</dt>
                <dd className="font-medium">10:00 – 22:00 · Fri 14:00 – 22:00</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 text-ink/40">{dict.contact.phoneTitle}</dt>
                <dd className="font-medium">+230 5812 3456</dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={`/${locale}/contact`} variant="secondary">
                {dict.nav.contact}
              </ButtonLink>
              <ButtonLink
                href="https://www.google.com/maps?q=Plaine+Verte,+Port+Louis,+Mauritius"
                target="_blank"
                rel="noreferrer"
                variant="outline"
              >
                {dict.home.directions}
              </ButtonLink>
            </div>
          </div>
          <div className="relative min-h-72 bg-sand">
            <iframe
              title={dict.contact.mapTitle}
              src="https://www.google.com/maps?q=Plaine%20Verte%2C%20Port%20Louis%2C%20Mauritius&output=embed"
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </>
  );
}
