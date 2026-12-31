import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, Cake, Gift, QrCode, Share2, Sparkles, Star, TrendingUp } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, fill, isLocale } from "@/lib/i18n";
import { getLoyaltySettings } from "@/lib/settings";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/dates";
import { StampRow } from "@/components/site/stamp-row";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { redeemableRewardWhere, welcomeAlreadyUsed } from "@/lib/security/welcome";

export const dynamic = "force-dynamic";

export default async function PortalHomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const customer = await getCurrentCustomer();
  if (!customer) redirect(`/${locale}/login`);
  const dict = getDictionary(locale);
  const settings = await getLoyaltySettings();

  // Mirrors the redeem-path guard: a welcome offer the customer can no longer
  // spend must not sit in the wallet looking like money they are owed.
  const [rewards, orders, recentStamps] = await Promise.all([
    prisma.reward.findMany({
      where: redeemableRewardWhere({
        customerId: customer.id,
        totalVisits: customer.totalVisits,
        welcomeUsed: await welcomeAlreadyUsed(prisma, customer.id),
      }),
      include: { rule: true },
      orderBy: { expiresAt: "asc" },
    }),
    prisma.order.findMany({
      where: { customerId: customer.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.stampLedger.findMany({
      where: { customerId: customer.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const stampsToGo = Math.max(0, settings.stampsRequired - customer.stampsBalance);
  const birthdayReward = rewards.find((reward) => reward.rule.type === "BIRTHDAY");
  const reasonLabels: Record<string, string> = {
    PURCHASE: dict.portal.reasonPurchase,
    STAMP_REDEEM: dict.portal.reasonReward,
    REFUND_REVERSAL: dict.portal.reasonRefund,
    ADJUSTMENT: dict.portal.reasonAdjustment,
  };
  const ruleNameLabels: Record<string, string> = {
    WELCOME_10: dict.offers.ruleNames.welcome,
    STAMP_10: dict.offers.ruleNames.stamps,
    BIRTHDAY_15: dict.offers.ruleNames.birthday,
    REFERRAL_100: dict.offers.ruleNames.referral,
    EID_20: dict.offers.ruleNames.occasion,
  };
  const statusLabels: Record<string, string> = {
    PAID: dict.order.paid,
    REFUNDED: dict.portal.statusRefunded,
    CANCELLED: dict.track.statusCancelled,
    DRAFT: dict.portal.statusDraft,
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">{dict.portal.title}</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          {fill(dict.portal.greeting, { name: customer.name.split(" ")[0] })}
        </h1>
        <p className="mt-1 text-sm text-ink/65">{dict.portal.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-saffron/40 bg-saffron/10 p-5">
        <p className="font-display text-lg font-semibold">{dict.portal.howItWorks}</p>
        <ol className="mt-3 grid gap-3 text-sm text-ink/70 sm:grid-cols-3">
          {[
            dict.portal.howStep1,
            fill(dict.portal.howStep2, { count: settings.stampsRequired }),
            dict.portal.howStep3,
          ].map((text, index) => (
            <li key={text} className="flex items-start gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-saffron text-[11px] font-bold text-ink">
                {index + 1}
              </span>
              <span className="leading-snug">{text}</span>
            </li>
          ))}
        </ol>
      </div>

      {birthdayReward ? (
        <div className="portal-birthday relative overflow-hidden rounded-[2rem] border border-saffron/50 bg-gradient-to-br from-saffron/25 via-cream to-pomegranate/10 p-6 sm:p-8">
          <span aria-hidden className="portal-birthday-glow" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-pomegranate text-cream shadow-lg">
                <Cake className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-2xl font-semibold text-navy">
                  {fill(dict.portal.birthdayTitle, { name: customer.name.split(" ")[0] })}
                </p>
                <p className="mt-1 max-w-lg text-sm text-navy/75">
                  {fill(dict.portal.birthdayText, {
                    pct: String(settings.birthdayDiscountPct),
                    code: birthdayReward.code,
                  })}
                </p>
              </div>
            </div>
            <Badge tone="gold">{birthdayReward.code}</Badge>
          </div>
          <div className="relative mt-6">
            <StampRow stamps={customer.stampsBalance} total={settings.stampsRequired} size="md" />
            <p className="mt-3 text-xs font-semibold text-navy/70">
              {fill(dict.portal.birthdayStamps, { count: String(stampsToGo) })}
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink/60">
            <Star className="h-3.5 w-3.5 text-saffron" /> {dict.portal.stamps}
          </p>
          <p className="mt-2 font-display text-4xl font-semibold">{customer.stampsBalance}</p>
          <p className="mt-1 text-xs text-ink/60">{fill(dict.portal.stampsToGo, { count: stampsToGo })}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink/60">
            <Sparkles className="h-3.5 w-3.5 text-pomegranate" /> {dict.portal.points}
          </p>
          <p className="mt-2 font-display text-4xl font-semibold">{customer.pointsBalance}</p>
          <p className="mt-1 text-xs text-ink/60">{dict.portal.rewards}: {rewards.length}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink/60">
            <TrendingUp className="h-3.5 w-3.5 text-olive" /> {dict.portal.visits}
          </p>
          <p className="mt-2 font-display text-4xl font-semibold">{customer.totalVisits}</p>
          <p className="mt-1 text-xs text-ink/60">{formatMoney(Number(customer.totalSpend))} {dict.portal.spent}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[2rem] bg-ink p-6 text-cream sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream/65">{dict.loyalty.stampCardTitle}</p>
            <p className="mt-1 font-display text-2xl">{customer.stampsBalance} / {settings.stampsRequired}</p>
          </div>
          <ButtonLink href={`/${locale}/portal/qr`} variant="gold" size="md">
            <QrCode className="h-4 w-4" /> {dict.portal.qrTitle}
          </ButtonLink>
        </div>
        <div className="mt-6">
          <StampRow stamps={customer.stampsBalance} size="lg" />
        </div>
        <p className="mt-4 text-xs text-cream/70">{dict.loyalty.expiryNote}</p>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-olive/15 text-olive">
              <Share2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold">{dict.portal.referralTitle}</h2>
              <p className="mt-1 max-w-md text-sm text-ink/65">
                {fill(dict.portal.referralText, { points: String(settings.referralPoints) })}
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-dashed border-olive/40 bg-olive/5 px-4 py-3 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-olive">{dict.portal.referralCode}</p>
            <p className="mt-1 font-mono text-lg font-bold tracking-wider text-ink" dir="ltr">{customer.referralCode}</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink/55">{dict.portal.referralShare}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-ink/10 bg-white/60 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{dict.portal.rewardsTitle}</h2>
            <Link href={`/${locale}/portal/rewards`} className="text-xs font-semibold text-pomegranate hover:underline">
              {dict.common.viewAll} →
            </Link>
          </div>
          {rewards.length ? (
            <ul className="mt-4 space-y-3">
              {rewards.map((reward) => (
                <li key={reward.id} className="flex items-center gap-3 rounded-xl bg-cream/70 p-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-saffron/20 text-[#7a530c]">
                    <Gift className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{ruleNameLabels[reward.rule.key] ?? reward.rule.name}</p>
                    <p className="text-[11px] text-ink/60">{dict.portal.expires} {formatDate(reward.expiresAt, locale)}</p>
                  </div>
                  <Badge tone="gold">{reward.code}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink/60">{dict.portal.noRewards}</p>
          )}
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/60 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{dict.portal.history}</h2>
            <Link href={`/${locale}/portal/orders`} className="text-xs font-semibold text-pomegranate hover:underline">
              {dict.common.viewAll} →
            </Link>
          </div>
          {recentStamps.length ? (
            <ul className="mt-4 space-y-2">
              {recentStamps.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between rounded-xl px-2 py-2 text-sm odd:bg-cream/60">
                  <span className="text-ink/60">{reasonLabels[entry.reason] ?? entry.reason.replaceAll("_", " ").toLowerCase()}</span>
                  <span className="flex items-center gap-3 text-xs">
                    <span className="text-ink/60">{formatDate(entry.createdAt, locale)}</span>
                    <span className={entry.delta >= 0 ? "font-bold text-olive" : "font-bold text-pomegranate"}>
                      {entry.delta >= 0 ? "+" : ""}{entry.delta}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink/60">{dict.portal.noHistory}</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold">{dict.portal.ordersTitle}</h2>
            <p className="text-xs text-ink/60">{dict.portal.offersTitle}</p>
          </div>
          <ButtonLink href={`/${locale}/order`} variant="secondary" size="sm">
            {dict.nav.orderNow} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </ButtonLink>
        </div>
        {orders.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-ink/5 last:border-0">
                    <td className="py-2.5 font-mono text-xs" dir="ltr">{order.orderNo}</td>
                    <td className="py-2.5 text-xs text-ink/60">{formatDate(order.createdAt, locale)}</td>
                    <td className="py-2.5 text-xs"><Badge tone="outline">{statusLabels[order.status] ?? order.status}</Badge></td>
                    <td className="py-2.5 text-end text-sm font-semibold">{formatMoney(Number(order.total))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-sm text-ink/60">{dict.portal.noOrders}</p>
        )}
      </div>
    </div>
  );
}
