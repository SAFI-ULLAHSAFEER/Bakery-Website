import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgePercent, Gift, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale, fill } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { FALLBACK_REWARD_RULES, getFallbackCoupons } from "@/lib/menu-fallback";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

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
    <section className="container-page pb-12 pt-24 lg:pb-16 lg:pt-28">
      <p className="eyebrow" data-ed-track>{dict.nav.offers}</p>
      <h1 data-ed-words data-ed-jelly className="mt-3 font-display text-4xl font-semibold sm:text-5xl">{dict.offers.title}</h1>
      <p className="mt-3 max-w-2xl text-base text-ink/60" data-ed-fade>{dict.offers.subtitle}</p>

      <div className="mt-12">
        <h2 data-ed-words className="font-display text-2xl font-semibold">{dict.offers.couponsTitle}</h2>
        <p className="mt-1 text-sm text-ink/65" data-ed-fade>{dict.offers.couponsText}</p>

        {coupons.length ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3" data-sig-offers>
            {coupons.map((coupon) => (
              <div key={coupon.id} data-sig-ticket className="[perspective:900px]">
                <div data-tilt className="relative h-full overflow-hidden rounded-2xl border border-ink/10 bg-white/70 p-6 shadow-[var(--shadow-card)] hover:border-gold/45">
                  <span className="absolute -end-10 -top-10 h-28 w-28 rounded-full bg-saffron/15" />
                  <Badge tone="gold">
                    <BadgePercent className="h-3 w-3" />
                    {coupon.type === "PERCENT" ? `${Number(coupon.value)}% ${dict.offers.off}` : `${formatMoney(Number(coupon.value))} ${dict.offers.off}`}
                  </Badge>
                  <p className="mt-4 font-mono text-2xl font-bold tracking-wider">{coupon.code}</p>
                  <div className="mt-4 space-y-1 border-t border-dashed border-ink/15 pe-14 pt-3 text-xs text-ink/65">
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
                  <span aria-hidden data-sig-seal className="sig-seal">
                    LAAM
                    <br />
                    FRESH
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-ink/15 bg-white/40 p-8 text-sm text-ink/65">
            {dict.offers.noOffers}
          </p>
        )}
      </div>

      <div className="mt-14">
        <h2 data-ed-words className="font-display text-2xl font-semibold">{dict.offers.rewardsTitle}</h2>
        <div className="relative mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-ed-group data-sig-rewards>
          {rules.map((rule) => (
            <div key={rule.id} data-ed-item data-tilt className="flex gap-4 rounded-2xl border border-ink/10 bg-white/60 p-5 hover:border-gold/45">
              <span data-sig-medallion className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pomegranate/10 text-pomegranate">
                {rule.type === "STAMP_CARD" ? <Gift className="h-5 w-5" /> : rule.type === "WELCOME" ? <Sparkles className="h-5 w-5" /> : <Gift className="h-5 w-5" />}
              </span>
              <div>
                <p className="text-sm font-semibold">{ruleNameLabels[rule.key] ?? rule.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink/65">
                  {ruleTypeLabels[rule.type] ?? rule.type} · {fill(dict.offers.validDays, { count: rule.validityDays })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
