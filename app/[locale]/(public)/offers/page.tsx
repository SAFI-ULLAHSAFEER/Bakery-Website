import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgePercent, Gift, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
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

  const [coupons, rules] = await Promise.all([
    prisma.coupon.findMany({
      where: { isActive: true, validTo: { gt: new Date() } },
      orderBy: { validTo: "asc" },
    }),
    prisma.rewardRule.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } }),
  ]);

  return (
    <section className="container-page py-12 lg:py-16">
      <p className="eyebrow">{dict.nav.offers}</p>
      <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">{dict.offers.title}</h1>
      <p className="mt-3 max-w-2xl text-base text-ink/60">{dict.offers.subtitle}</p>

      <div className="mt-12">
        <h2 className="font-display text-2xl font-semibold">{dict.offers.couponsTitle}</h2>
        <p className="mt-1 text-sm text-ink/50">{dict.offers.couponsText}</p>

        {coupons.length ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {coupons.map((coupon) => (
              <div key={coupon.id} className="relative overflow-hidden rounded-2xl border border-ink/10 bg-white/70 p-6 shadow-[var(--shadow-card)]">
                <span className="absolute -end-10 -top-10 h-28 w-28 rounded-full bg-saffron/15" />
                <Badge tone="gold">
                  <BadgePercent className="h-3 w-3" />
                  {coupon.type === "PERCENT" ? `${Number(coupon.value)}% ${dict.offers.off}` : `${formatMoney(Number(coupon.value))} ${dict.offers.off}`}
                </Badge>
                <p className="mt-4 font-mono text-2xl font-bold tracking-wider">{coupon.code}</p>
                <div className="mt-4 space-y-1 border-t border-dashed border-ink/15 pt-3 text-xs text-ink/50">
                  <p>{dict.offers.minSpend}: {formatMoney(Number(coupon.minSpend))}</p>
                  <p>
                    {dict.offers.validUntil}{" "}
                    {new Intl.DateTimeFormat(locale === "ar" ? "ar-MU" : locale === "fr" ? "fr-MU" : "en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }).format(coupon.validTo)}
                  </p>
                  {coupon.maxUses ? <p>Limited to {coupon.maxUses} uses</p> : null}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-ink/15 bg-white/40 p-8 text-sm text-ink/50">
            {dict.offers.noOffers}
          </p>
        )}
      </div>

      <div className="mt-14">
        <h2 className="font-display text-2xl font-semibold">{dict.offers.rewardsTitle}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rules.map((rule) => (
            <div key={rule.id} className="flex gap-4 rounded-2xl border border-ink/10 bg-white/60 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pomegranate/10 text-pomegranate">
                {rule.type === "STAMP_CARD" ? <Gift className="h-5 w-5" /> : rule.type === "WELCOME" ? <Sparkles className="h-5 w-5" /> : <Gift className="h-5 w-5" />}
              </span>
              <div>
                <p className="text-sm font-semibold">{rule.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink/50">
                  {rule.type.replaceAll("_", " ").toLowerCase()} · valid {rule.validityDays} days
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
