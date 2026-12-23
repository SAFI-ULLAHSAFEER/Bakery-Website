import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgePercent, Gift, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale, fill } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { FALLBACK_REWARD_RULES, getFallbackCoupons } from "@/lib/menu-fallback";
import { WELCOME_VALIDITY_DAYS } from "@/lib/security/welcome";

export const dynamic = "force-dynamic";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.offers.title, description: dict.offers.subtitle };
}

export default async function OffersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const ruleTypeLabels: Record<string, string> = {
    STAMP_CARD: dict.offers.types.stamp,
    POINTS_REDEEM: dict.offers.types.points,
    WELCOME: dict.offers.types.welcome,
    BIRTHDAY: dict.offers.types.birthday,
    REFERRAL: dict.offers.types.referral,
    OCCASION: dict.offers.types.occasion,
    PROMO: dict.offers.types.promo,
  };
  const ruleNameLabels: Record<string, string> = {
    WELCOME_10: dict.offers.ruleNames.welcome,
    STAMP_10: dict.offers.ruleNames.stamps,
    BIRTHDAY_15: dict.offers.ruleNames.birthday,
    REFERRAL_100: dict.offers.ruleNames.referral,
    EID_20: dict.offers.ruleNames.occasion,
  };

  const [dbCoupons, dbRules] = await Promise.all([
    prisma.coupon.findMany({
      where: { isActive: true, validTo: { gt: new Date() } },
      orderBy: { validTo: "asc" },
    }),
    prisma.rewardRule.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } }),
  ]);

  const coupons = dbCoupons.length > 0 ? dbCoupons : getFallbackCoupons();
  const rules = dbRules.length > 0 ? dbRules : FALLBACK_REWARD_RULES;

  return (
    <div className="min-h-screen">
      <section className="container-page pb-20 pt-28 lg:pt-32">
        <p className="eyebrow lite-rise">{dict.nav.offers}</p>
        <h1 className="lite-rise mt-3 font-poster text-4xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-laam-cream sm:text-5xl lg:text-6xl">
          {dict.offers.title}
        </h1>
        <p className="lite-rise mt-3 max-w-2xl text-base text-laam-cream/70">{dict.offers.subtitle}</p>

        <div className="mt-12">
          <h2 data-reveal className="font-poster text-3xl font-extrabold uppercase tracking-[0.02em] text-laam-cream">
            {dict.offers.couponsTitle}
          </h2>
          <p data-reveal className="mt-1 text-sm text-laam-cream/70">{dict.offers.couponsText}</p>

          {coupons.length ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {coupons.map((coupon, index) => (
                <div
                  key={coupon.id}
                  data-reveal
                  data-tilt3d="8"
                  style={delay(index * 80)}
                  className="relative h-full overflow-hidden rounded-[1.5rem] border border-laam-sand/25 bg-laam-cream p-6 text-navy shadow-[0_24px_50px_-30px_rgba(4,8,18,0.9)]"
                >
                  <span className="absolute -end-10 -top-10 h-28 w-28 rounded-full bg-navy/10" />
                  <span className="relative inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-laam-sand">
                    <BadgePercent className="h-3 w-3" />
                    {coupon.type === "PERCENT" ? `${Number(coupon.value)}% ${dict.offers.off}` : `${formatMoney(Number(coupon.value))} ${dict.offers.off}`}
                  </span>
                  <p className="relative mt-4 font-mono text-2xl font-bold tracking-wider text-navy">{coupon.code}</p>
                  <div className="relative mt-4 space-y-1 border-t border-dashed border-navy/20 pe-14 pt-3 text-xs text-navy/70">
                    <p>{dict.offers.minSpend}: {formatMoney(Number(coupon.minSpend))}</p>
                    <p>
                      {dict.offers.validUntil}{" "}
                      {new Intl.DateTimeFormat(locale === "ar" ? "ar-MU" : locale === "fr" ? "fr-MU" : "en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(coupon.validTo)}
                    </p>
                    {coupon.maxUses ? <p>{fill(dict.offers.limitedUses, { count: coupon.maxUses })}</p> : null}
                  </div>
                  <span aria-hidden className="absolute bottom-4 end-4 grid h-12 w-12 rotate-[-10deg] place-items-center rounded-full border-2 border-dashed border-navy/30 text-center text-[8px] font-bold uppercase leading-tight text-navy/70">
                    LAAM
                    <br />
                    FRESH
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-2xl border border-dashed border-laam-sand/30 bg-navy-deep/70 p-8 text-sm text-laam-cream/70">
              {dict.offers.noOffers}
            </p>
          )}
        </div>

        <div className="mt-14">
          <h2 data-reveal className="font-poster text-3xl font-extrabold uppercase tracking-[0.02em] text-laam-cream">
            {dict.offers.rewardsTitle}
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {rules.map((rule, index) => (
              <div
                key={rule.id}
                data-reveal
                data-tilt3d="6"
                style={delay(index * 70)}
                className="flex gap-4 rounded-[1.5rem] border border-laam-sand/25 bg-navy-deep/70 p-5 transition-colors hover:border-laam-sand/60"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-laam-sand/15 text-laam-sand">
                  {rule.type === "WELCOME" ? <Sparkles className="h-5 w-5" /> : <Gift className="h-5 w-5" />}
                </span>
                <div>
                  <p className="text-sm font-semibold text-laam-cream">{ruleNameLabels[rule.key] ?? rule.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-laam-cream/65">
                    {ruleTypeLabels[rule.type] ?? rule.type} · {fill(dict.offers.validDays, { count: rule.type === "WELCOME" ? Math.min(rule.validityDays, WELCOME_VALIDITY_DAYS) : rule.validityDays })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
