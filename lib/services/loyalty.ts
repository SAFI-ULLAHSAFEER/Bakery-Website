import crypto from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DEFAULT_LOYALTY_SETTINGS, getLoyaltySettings, type LoyaltySettings } from "@/lib/settings";
import { round2 } from "@/lib/money";
import { queueNotification, type OutboxChannel } from "@/lib/providers";
import { rewardCode } from "@/lib/services/ids";
import { WELCOME_RULE_KEY, welcomeActiveCutoff, welcomeExpired } from "@/lib/security/welcome";

type Tx = Prisma.TransactionClient;

export type AwardResult = {
  awarded: boolean;
  stampsEarned: number;
  pointsEarned: number;
  stampsBalance: number;
  pointsBalance: number;
  stampRewardCode: string | null;
  welcomeRewardCode: string | null;
  halfwayReached: boolean;
};

async function settingsFrom(tx: Tx): Promise<LoyaltySettings> {
  const row = await tx.setting.findUnique({ where: { key: "loyalty" } });
  return { ...DEFAULT_LOYALTY_SETTINGS, ...((row?.value as Partial<LoyaltySettings>) ?? {}) };
}

export async function awardForOrder(
  tx: Tx,
  input: { customerId: string; orderId: string; orderTotal: number; staffId?: string | null }
): Promise<AwardResult> {
  const already = await tx.stampLedger.findUnique({
    where: { orderId_reason: { orderId: input.orderId, reason: "PURCHASE" } },
  });

  if (already) {
    const customer = await tx.customer.findUniqueOrThrow({ where: { id: input.customerId } });
    return {
      awarded: false,
      stampsEarned: 0,
      pointsEarned: 0,
      stampsBalance: customer.stampsBalance,
      pointsBalance: customer.pointsBalance,
      stampRewardCode: null,
      welcomeRewardCode: null,
      halfwayReached: false,
    };
  }

  const settings = await settingsFrom(tx);
  const customer = await tx.customer.update({
    where: { id: input.customerId },
    data: {
      stampsBalance: { increment: 1 },
      pointsBalance: { increment: settings.pointsPerVisit },
      totalVisits: { increment: 1 },
      totalSpend: { increment: input.orderTotal },
      lastVisitAt: new Date(),
    },
  });

  await tx.stampLedger.create({
    data: {
      customerId: input.customerId,
      orderId: input.orderId,
      delta: 1,
      balanceAfter: customer.stampsBalance,
      reason: "PURCHASE",
      staffId: input.staffId ?? null,
    },
  });
  await tx.pointsLedger.create({
    data: {
      customerId: input.customerId,
      orderId: input.orderId,
      delta: settings.pointsPerVisit,
      balanceAfter: customer.pointsBalance,
      reason: "PURCHASE",
      expiresAt: new Date(Date.now() + settings.pointsExpiryDays * 24 * 60 * 60 * 1000),
    },
  });

  let stampsBalance = customer.stampsBalance;
  let stampRewardCode: string | null = null;
  const stampRule = await tx.rewardRule.findUnique({ where: { key: "STAMP_10" } });
  if (stampRule?.isActive && stampsBalance >= settings.stampsRequired) {
    stampsBalance -= settings.stampsRequired;
    await tx.customer.update({ where: { id: input.customerId }, data: { stampsBalance } });
    await tx.stampLedger.create({
      data: {
        customerId: input.customerId,
        orderId: input.orderId,
        delta: -settings.stampsRequired,
        balanceAfter: stampsBalance,
        reason: "STAMP_REDEEM",
        note: "Automatic stamp card reward",
        staffId: input.staffId ?? null,
      },
    });
    const reward = await tx.reward.create({
      data: {
        customerId: input.customerId,
        ruleId: stampRule.id,
        code: rewardCode("R"),
        sourceOrderId: input.orderId,
        periodKey: input.orderId,
        expiresAt: new Date(Date.now() + stampRule.validityDays * 24 * 60 * 60 * 1000),
      },
    });
    stampRewardCode = reward.code;
  }

  if (customer.totalVisits === 1) {
    const welcomeRule = await tx.rewardRule.findUnique({ where: { key: WELCOME_RULE_KEY } });
    if (welcomeRule) {
      await tx.reward.updateMany({
        where: { customerId: input.customerId, ruleId: welcomeRule.id, status: "AVAILABLE" },
        data: { status: "EXPIRED" },
      });
    }
  }

  if (customer.totalVisits === 1) {
    if (settings.referralPoints > 0) {
      const referral = await tx.referral.findUnique({ where: { refereeId: input.customerId } });
      if (referral && referral.status === "PENDING") {
        const referrer = await tx.customer.update({
          where: { id: referral.referrerId },
          data: { pointsBalance: { increment: settings.referralPoints } },
        });
        await tx.pointsLedger.create({
          data: {
            customerId: referrer.id,
            delta: settings.referralPoints,
            balanceAfter: referrer.pointsBalance,
            reason: "REFERRAL",
            note: `Referral bonus for inviting ${customer.name}`,
            expiresAt: new Date(Date.now() + settings.pointsExpiryDays * 24 * 60 * 60 * 1000),
          },
        });
        await tx.referral.update({
          where: { id: referral.id },
          data: { status: "COMPLETED", completedAt: new Date() },
        });
      }
    }
  }

  const halfway = Math.floor(settings.stampsRequired / 2);
  const halfwayReached = halfway > 0 && stampsBalance === halfway;

  return {
    awarded: true,
    stampsEarned: 1,
    pointsEarned: settings.pointsPerVisit,
    stampsBalance,
    pointsBalance: customer.pointsBalance,
    stampRewardCode,
    welcomeRewardCode: null,
    halfwayReached,
  };
}

export async function notifyStampHalfway(customerId: string, stampsBalance: number) {
  const settings = await getLoyaltySettings();
  const halfway = Math.floor(settings.stampsRequired / 2);
  if (halfway <= 0 || stampsBalance !== halfway) return;

  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    include: { consents: true },
  });
  if (!customer) return;

  const firstName = customer.name.split(" ")[0] || "friend";
  const remaining = Math.max(0, settings.stampsRequired - stampsBalance);
  const payload = {
    name: customer.name,
    firstName,
    locale: customer.locale,
    stampsBalance,
    stampsNeeded: remaining,
    stampsRequired: settings.stampsRequired,
  };
  const whatsappConsent = customer.consents.some((consent) => consent.type === "MARKETING_WHATSAPP" && consent.granted);
  if (whatsappConsent) {
    await queueNotification({
      customerId: customer.id,
      recipient: customer.mobile,
      channel: "WHATSAPP",
      event: "loyalty.stamps_halfway",
      payload: {
        ...payload,
        message: `${firstName}, you're halfway there! You have ${stampsBalance} stamps — ${remaining} more stamps needed to unlock your free reward. — LAAM`,
      },
    });
  }
  if (customer.email) {
    await queueNotification({
      customerId: customer.id,
      recipient: customer.email,
      channel: "EMAIL",
      event: "loyalty.stamps_halfway",
      payload,
    });
  }
}

export async function discountForReward(tx: Tx, rewardId: string, customerId: string, subtotal: number) {
  const reward = await tx.reward.findUnique({ where: { id: rewardId }, include: { rule: true } });
  if (!reward || reward.customerId !== customerId) throw new Error("Reward not found for this customer.");
  if (reward.status !== "AVAILABLE" || reward.redeemedAt) throw new Error("This reward is no longer available.");
  if (reward.expiresAt.getTime() <= Date.now()) throw new Error("This reward has expired.");
  if (reward.rule.type === "WELCOME") {
    if (welcomeExpired(reward.issuedAt, reward.expiresAt)) throw new Error("This welcome reward has expired.");
    const customer = await tx.customer.findUniqueOrThrow({
      where: { id: customerId },
      select: { totalVisits: true },
    });
    if (customer.totalVisits > 0) {
      throw new Error("Welcome discount is only valid on your first order.");
    }
    const usedWelcome = await tx.redemption.findFirst({
      where: {
        customerId,
        revertedAt: null,
        reward: { rule: { type: "WELCOME" } },
      },
      select: { id: true },
    });
    if (usedWelcome) throw new Error("Welcome discount can only be used once.");
  }

  const config = (reward.rule.config ?? {}) as { discountPct?: number; freeProductSku?: string };
  let discount = 0;
  if (typeof config.discountPct === "number") discount = round2((subtotal * config.discountPct) / 100);
  if (config.freeProductSku) {
    const product = await tx.product.findUnique({ where: { sku: config.freeProductSku } });
    discount = product ? round2(Number(product.price)) : 0;
  }
  return { reward, discount: Math.min(discount, subtotal) };
}

export async function redeemReward(
  tx: Tx,
  input: { rewardId: string; orderId: string; branchId: string; customerId: string; staffId?: string | null; subtotal: number }
) {
  const { reward, discount } = await discountForReward(tx, input.rewardId, input.customerId, input.subtotal);
  const claimed = await tx.reward.updateMany({
    where: {
      id: reward.id,
      customerId: input.customerId,
      status: "AVAILABLE",
      redeemedAt: null,
      expiresAt: { gt: new Date() },
    },
    data: { status: "REDEEMED", redeemedAt: new Date(), sourceOrderId: input.orderId },
  });

  if (claimed.count === 0) throw new Error("This reward is no longer available.");
  await tx.redemption.create({
    data: {
      rewardId: reward.id,
      orderId: input.orderId,
      branchId: input.branchId,
      customerId: input.customerId,
      staffId: input.staffId ?? null,
      discountAmount: discount,
    },
  });
  return { code: reward.code, discount };
}

/**
 * Gives back what an order consumed once the order itself is undone: the coupon
 * use and every reward whose own validity window is still open. Call this after
 * the loyalty reversal — a welcome offer is judged on the visit count, and the
 * cancelled order must already be off that count.
 */
export async function releaseOrderOffers(tx: Tx, orderId: string) {
  const now = Date.now();

  const usage = await tx.couponUsage.findUnique({ where: { orderId } });
  if (usage) {
    await tx.couponUsage.delete({ where: { id: usage.id } });
    await tx.coupon.update({ where: { id: usage.couponId }, data: { usedCount: { decrement: 1 } } });
  }

  const redemptions = await tx.redemption.findMany({
    where: { orderId, revertedAt: null },
    select: { id: true, rewardId: true },
  });
  for (const redemption of redemptions) {
    const reward = await tx.reward.findUnique({
      where: { id: redemption.rewardId },
      include: { rule: true, customer: { select: { totalVisits: true } } },
    });
    const welcomeBlocked =
      reward &&
      reward.rule.type === "WELCOME" &&
      (reward.customer.totalVisits > 0 || welcomeExpired(reward.issuedAt, reward.expiresAt, now));
    const dead = !reward || reward.expiresAt.getTime() <= now || welcomeBlocked;

    if (dead) {
      await tx.redemption.update({ where: { id: redemption.id }, data: { revertedAt: new Date(now) } });
      if (reward) {
        await tx.reward.updateMany({ where: { id: reward.id, status: "REDEEMED" }, data: { status: "EXPIRED" } });
      }
      continue;
    }

    // A reward holds at most one redemption row, so the spent record has to go
    // before the spendable one can be redeemed again.
    await tx.redemption.delete({ where: { id: redemption.id } });
    await tx.reward.updateMany({
      where: { id: reward.id, status: "REDEEMED" },
      data: { status: "AVAILABLE", redeemedAt: null },
    });
  }
  return redemptions.length;
}

export async function adjustLoyalty(input: {
  customerId: string;
  stampsDelta?: number;
  pointsDelta?: number;
  note: string;
  staffId: string;
}) {
  const stampsDelta = Math.trunc(input.stampsDelta ?? 0);
  const pointsDelta = Math.trunc(input.pointsDelta ?? 0);
  if (!stampsDelta && !pointsDelta) return { ok: false, error: "Enter a stamp or point adjustment." };

  await prisma.$transaction(async (tx) => {
    const customer = await tx.customer.findUniqueOrThrow({ where: { id: input.customerId } });
    const stampsBalance = customer.stampsBalance + stampsDelta;
    const pointsBalance = customer.pointsBalance + pointsDelta;
    if (stampsBalance < 0 || pointsBalance < 0) throw new Error("Adjustment would make the balance negative.");

    await tx.customer.update({ where: { id: customer.id }, data: { stampsBalance, pointsBalance } });
    if (stampsDelta) {
      await tx.stampLedger.create({
        data: {
          customerId: customer.id,
          delta: stampsDelta,
          balanceAfter: stampsBalance,
          reason: "ADJUSTMENT",
          note: input.note,
          staffId: input.staffId,
        },
      });
    }
    if (pointsDelta) {
      await tx.pointsLedger.create({
        data: {
          customerId: customer.id,
          delta: pointsDelta,
          balanceAfter: pointsBalance,
          reason: "ADJUSTMENT",
          note: input.note,
          staffId: input.staffId,
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      });
    }
  });

  return { ok: true };
}

export async function expireLapsedRewards() {
  const now = new Date();
  const [lapsed, oldWelcome] = await Promise.all([
    prisma.reward.updateMany({
      where: { status: "AVAILABLE", expiresAt: { lt: now } },
      data: { status: "EXPIRED" },
    }),
    prisma.reward.updateMany({
      where: {
        status: "AVAILABLE",
        issuedAt: { lt: welcomeActiveCutoff(now.getTime()) },
        rule: { type: "WELCOME" },
      },
      data: { status: "EXPIRED" },
    }),
  ]);
  return lapsed.count + oldWelcome.count;
}

export async function expirePointsLots() {
  const cutoff = new Date();
  const lots = await prisma.pointsLedger.findMany({
    where: { delta: { gt: 0 }, expiresAt: { lt: cutoff }, reason: { in: ["PURCHASE", "ADJUSTMENT", "REFERRAL", "BIRTHDAY"] } },
    orderBy: { createdAt: "asc" },
  });
  let expiredTotal = 0;
  for (const lot of lots) {
    let remaining = lot.delta;
    const used = await prisma.pointsLedger.aggregate({
      where: { customerId: lot.customerId, delta: { lt: 0 }, createdAt: { gte: lot.createdAt } },
      _sum: { delta: true },
    });
    const usedAbsolute = Math.abs(used._sum.delta ?? 0);
    if (usedAbsolute >= lot.delta) continue;
    remaining = lot.delta - usedAbsolute;
    if (remaining <= 0) continue;

    const customer = await prisma.customer.findUniqueOrThrow({ where: { id: lot.customerId } });
    const delta = -Math.min(remaining, customer.pointsBalance);
    if (delta === 0) continue;
    await prisma.$transaction([
      prisma.customer.update({ where: { id: customer.id }, data: { pointsBalance: { increment: delta } } }),
      prisma.pointsLedger.create({
        data: {
          customerId: customer.id,
          delta,
          balanceAfter: customer.pointsBalance + delta,
          reason: "EXPIRY",
          note: `Expired points lot from ${lot.createdAt.toISOString().slice(0, 10)}`,
        },
      }),
    ]);
    expiredTotal += Math.abs(delta);
  }
  return expiredTotal;
}

export async function issueBirthdayRewards() {
  const now = new Date();
  const customers = await prisma.customer.findMany({
    where: { birthDate: { not: null }, isActive: true, deletedAt: null },
    select: {
      id: true,
      birthDate: true,
      name: true,
      email: true,
      mobile: true,
      locale: true,
      stampsBalance: true,
      consents: true,
    },
  });
  const year = now.getFullYear();
  let issued = 0;
  const rule = await prisma.rewardRule.findUnique({ where: { key: "BIRTHDAY_15" } });
  if (!rule || !rule.isActive) return 0;
  const settings = await getLoyaltySettings();

  for (const customer of customers) {
    if (!customer.birthDate) continue;
    if (customer.birthDate.getMonth() !== now.getMonth() || customer.birthDate.getDate() !== now.getDate()) continue;
    const periodKey = `${year}-birthday`;
    const existing = await prisma.reward.findFirst({ where: { customerId: customer.id, ruleId: rule.id, periodKey } });
    if (existing) continue;
    const expiresAt = new Date(Date.now() + rule.validityDays * 24 * 60 * 60 * 1000);
    const reward = await prisma.reward.create({
      data: {
        customerId: customer.id,
        ruleId: rule.id,
        code: rewardCode("B"),
        periodKey,
        expiresAt,
      },
    });
    issued++;

    const firstName = customer.name.split(" ")[0] || "friend";
    const remaining = Math.max(0, settings.stampsRequired - customer.stampsBalance);
    const payload = {
      name: customer.name,
      firstName,
      locale: customer.locale,
      rewardCode: reward.code,
      stampsBalance: customer.stampsBalance,
      stampsNeeded: remaining,
      stampsRequired: settings.stampsRequired,
      expiresAt: expiresAt.toISOString(),
    };
    const whatsappConsent = customer.consents.some((consent) => consent.type === "MARKETING_WHATSAPP" && consent.granted);
    if (whatsappConsent) {
      await queueNotification({
        customerId: customer.id,
        recipient: customer.mobile,
        channel: "WHATSAPP",
        event: "loyalty.birthday",
        payload: {
          ...payload,
          message: `Happy birthday, ${firstName}! Join us for your birthday treat — code ${reward.code}. You have ${customer.stampsBalance}/${settings.stampsRequired} stamps, ${remaining} more to complete your card. — LAAM`,
        },
      });
    }
    if (customer.email) {
      await queueNotification({
        customerId: customer.id,
        recipient: customer.email,
        channel: "EMAIL",
        event: "loyalty.birthday",
        payload,
      });
    }
  }
  return issued;
}

const REMINDER_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export async function sendExpiryReminders() {
  const now = new Date();
  const cutoff = new Date(now.getTime() + REMINDER_WINDOW_MS);

  const [rewards, lots] = await Promise.all([
    prisma.reward.findMany({
      where: { status: "AVAILABLE", expiresAt: { gte: now, lte: cutoff } },
      select: { customerId: true, expiresAt: true },
    }),
    prisma.pointsLedger.findMany({
      where: { delta: { gt: 0 }, expiresAt: { gte: now, lte: cutoff } },
      select: { customerId: true, delta: true, expiresAt: true },
    }),
  ]);

  const pending = new Map<string, { rewards: number; points: number; expiresAt: Date }>();
  const track = (customerId: string, expiresAt: Date, patch: { reward?: boolean; points?: number }) => {
    const entry = pending.get(customerId) ?? { rewards: 0, points: 0, expiresAt };
    if (expiresAt < entry.expiresAt) entry.expiresAt = expiresAt;
    if (patch.reward) entry.rewards += 1;
    if (patch.points) entry.points += patch.points;
    pending.set(customerId, entry);
  };
  for (const reward of rewards) track(reward.customerId, reward.expiresAt, { reward: true });
  for (const lot of lots) track(lot.customerId, lot.expiresAt!, { points: lot.delta });
  if (!pending.size) return 0;

  const customers = await prisma.customer.findMany({
    where: { id: { in: [...pending.keys()] }, isActive: true, deletedAt: null },
    include: { consents: true },
  });

  const recentlyNotified = new Set(
    (
      await prisma.notification.findMany({
        where: {
          customerId: { in: customers.map((customer) => customer.id) },
          event: "loyalty.expiry_reminder",
          createdAt: { gte: new Date(now.getTime() - REMINDER_WINDOW_MS) },
        },
        select: { customerId: true },
      })
    ).map((row) => row.customerId)
  );

  let sent = 0;
  for (const customer of customers) {
    const info = pending.get(customer.id);
    if (!info || recentlyNotified.has(customer.id)) continue;
    const granted = (type: string) => customer.consents.some((consent) => consent.type === type && consent.granted);
    const channel: OutboxChannel | null = granted("MARKETING_WHATSAPP")
      ? "WHATSAPP"
      : granted("MARKETING_SMS")
        ? "SMS"
        : granted("MARKETING_EMAIL") && customer.email
          ? "EMAIL"
          : null;
    if (!channel) continue;

    await queueNotification({
      customerId: customer.id,
      recipient: channel === "EMAIL" ? customer.email : customer.mobile,
      channel,
      event: "loyalty.expiry_reminder",
      payload: {
        rewardCount: info.rewards,
        points: info.points,
        expiresAt: info.expiresAt.toISOString(),
        locale: customer.locale,
      },
    });
    sent++;
  }
  return sent;
}

export async function findRewardRule(key: string) {
  return prisma.rewardRule.findUnique({ where: { key } });
}

export function randomId() {
  return crypto.randomBytes(6).toString("hex");
}
