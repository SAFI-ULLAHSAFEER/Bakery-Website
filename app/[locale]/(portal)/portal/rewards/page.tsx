import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Gift } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { getDictionary, isLocale } from "@/lib/i18n";
import { formatDate } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { welcomeExpired } from "@/lib/security/welcome";

export const dynamic = "force-dynamic";

export default async function RewardsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const customer = await getCurrentCustomer();
  if (!customer) redirect(`/${locale}/login`);
  const dict = getDictionary(locale);

  const ruleNameLabels: Record<string, string> = {
    WELCOME_10: dict.offers.ruleNames.welcome,
    STAMP_10: dict.offers.ruleNames.stamps,
    BIRTHDAY_15: dict.offers.ruleNames.birthday,
    REFERRAL_100: dict.offers.ruleNames.referral,
    EID_20: dict.offers.ruleNames.occasion,
  };

  const rewards = await prisma.reward.findMany({
    where: { customerId: customer.id },
    include: { rule: true },
    orderBy: [{ status: "asc" }, { expiresAt: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">{dict.portal.rewardsTitle}</h1>
          <p className="mt-1 text-sm text-ink/65">{dict.portal.redeemInfo}</p>
        </div>
        <Link href={`/${locale}/order`} className="text-sm font-semibold text-pomegranate hover:underline">
          {dict.nav.orderNow} →
        </Link>
      </div>

      {rewards.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {rewards.map((reward) => {
            const expired =
              reward.status === "EXPIRED" ||
              reward.expiresAt < new Date() ||
              (reward.rule.type === "WELCOME" && welcomeExpired(reward.issuedAt, reward.expiresAt));
            return (
              <div
                key={reward.id}
                className={`rounded-2xl border p-5 ${
                  expired ? "border-ink/10 bg-white/40 opacity-70" : "border-ink/10 bg-white/70 shadow-[var(--shadow-card)]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-saffron/15 text-[#7a530c]">
                    <Gift className="h-5 w-5" />
                  </span>
                  <Badge tone={expired ? "outline" : reward.status === "AVAILABLE" ? "gold" : "olive"}>
                    {expired ? dict.portal.expired : reward.status === "REDEEMED" ? dict.portal.redeemed : dict.portal.available}
                  </Badge>
                </div>
                <p className="mt-4 font-display text-lg font-semibold">{ruleNameLabels[reward.rule.key] ?? reward.rule.name}</p>
                <p className="mt-1 text-xs text-ink/60">{dict.portal.expires} {formatDate(reward.expiresAt, locale)}</p>
                <p className="mt-4 rounded-xl bg-cream px-4 py-2 text-center font-mono text-sm font-bold tracking-wider" dir="ltr">
                  {reward.code}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-ink/15 bg-white/40 p-10 text-center text-sm text-ink/65">
          {dict.portal.noRewards}
        </p>
      )}
    </div>
  );
}
