import { prisma } from "@/lib/prisma";
import { awardForOrder, type AwardResult } from "@/lib/services/loyalty";
import { notifyOrder } from "@/lib/services/order-notify";
import { createJuiceCheckout, juiceLive } from "@/lib/providers/juice";
import { buildJuiceReturnUrl, buildJuiceSandboxPath } from "@/lib/services/payment-tokens";
import type { Prisma } from "@prisma/client";
import { welcomeExpired } from "@/lib/security/welcome";

export type JuiceOrderSummary = {
  id: string;
  orderNo: string;
  total: number;
  customerId: string | null;
  status: string;
  scheduledFor: Date | null;
};

function summary(order: {
  id: string;
  orderNo: string;
  total: Prisma.Decimal;
  customerId: string | null;
  status: string;
  scheduledFor: Date | null;
}): JuiceOrderSummary {
  return {
    id: order.id,
    orderNo: order.orderNo,
    total: Number(order.total),
    customerId: order.customerId,
    status: order.status,
    scheduledFor: order.scheduledFor,
  };
}

/**
 * Creates the hosted (live) or simulator (sandbox) Juice payment page for a
 * DRAFT order and stores the session on its PENDING payment row.
 */
export async function startJuicePayment(input: {
  orderId: string;
  orderNo: string;
  total: number;
  locale: string;
  baseUrl?: string;
}) {
  const payment = await prisma.payment.findFirst({
    where: { orderId: input.orderId, provider: "JUICE" },
    orderBy: { createdAt: "desc" },
  });
  if (!payment) throw new Error("This order has no Juice payment to start.");

  if (!juiceLive()) {
    await prisma.payment.update({ where: { id: payment.id }, data: { mode: "SANDBOX" } });
    return {
      url: buildJuiceSandboxPath(input.orderId, input.locale, input.baseUrl),
      mode: "SANDBOX" as const,
    };
  }

  const session = await createJuiceCheckout({
    orderNo: input.orderNo,
    amount: input.total,
    description: `LAAM order ${input.orderNo}`,
    returnUrl: buildJuiceReturnUrl(input.orderId, input.locale, input.baseUrl),
  });

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      mode: "LIVE",
      providerRef: session.sessionId,
      rawPayload: {
        sessionId: session.sessionId,
        redirectUrl: session.redirectUrl,
        successIndicator: session.successIndicator,
      },
    },
  });

  return { url: session.redirectUrl, mode: "LIVE" as const };
}

export type FinalizeResult =
  | { status: "paid" | "already-paid"; order: JuiceOrderSummary }
  | { status: "not-found" | "not-payable"; order: JuiceOrderSummary | null };

/** Marks a DRAFT Juice order PAID and awards loyalty exactly once. */
export async function finalizeJuicePayment(input: {
  orderNo: string;
  providerRef?: string | null;
  gatewayPayload?: Record<string, unknown> | null;
}): Promise<FinalizeResult> {
  const order = await prisma.order.findUnique({
    where: { orderNo: input.orderNo },
    include: { items: { orderBy: { id: "asc" }, select: { nameSnapshot: true, quantity: true } } },
  });
  if (!order) return { status: "not-found", order: null };
  if (order.status === "PAID") return { status: "already-paid", order: summary(order) };
  if (order.status !== "DRAFT") return { status: "not-payable", order: summary(order) };

  const result = await prisma.$transaction(async (tx) => {
    const marked = await tx.order.updateMany({
      where: { id: order.id, status: "DRAFT" },
      data: { status: "PAID", paidAt: new Date() },
    });
    if (!marked.count) return { released: false, award: null as AwardResult | null };

    const payment = await tx.payment.findFirst({
      where: { orderId: order.id, provider: "JUICE" },
      orderBy: { createdAt: "desc" },
    });
    if (payment) {
      const raw = input.gatewayPayload
        ? { ...((payment.rawPayload as Record<string, unknown> | null) ?? {}), gateway: input.gatewayPayload }
        : undefined;
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAID",
          paidAt: new Date(),
          providerRef: input.providerRef ?? payment.providerRef,
          ...(raw ? { rawPayload: raw as Prisma.InputJsonValue } : {}),
        },
      });
    }

    let award: AwardResult | null = null;
    if (order.customerId) {
      award = await awardForOrder(tx, {
        customerId: order.customerId,
        orderId: order.id,
        orderTotal: Number(order.total),
      });
    }

    await tx.auditLog.create({
      data: {
        actorType: "CUSTOMER",
        actorId: order.customerId,
        action: "payment.juice.paid",
        entity: "Order",
        entityId: order.id,
        data: { orderNo: order.orderNo, total: Number(order.total), providerRef: input.providerRef ?? null },
      },
    });
    return { released: true, award };
  });

  if (result.award) {
    try {
      await notifyOrder({
        orderId: order.id,
        customerId: order.customerId,
        orderNo: order.orderNo,
        total: Number(order.total),
        award: {
          pointsEarned: result.award.pointsEarned,
          stampsBalance: result.award.stampsBalance,
          pointsBalance: result.award.pointsBalance,
          stampRewardCode: result.award.stampRewardCode,
          welcomeRewardCode: result.award.welcomeRewardCode,
          halfwayReached: result.award.halfwayReached,
        },
        channel: order.channel,
        items: order.items.map((item) => ({ name: item.nameSnapshot, quantity: item.quantity })),
        scheduledFor: order.scheduledFor,
      });
    } catch (error) {
      console.error("Juice payment confirmation notification failed", error);
    }
  }

  const fresh = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
  return { status: result.released ? "paid" : "already-paid", order: summary(fresh) };
}

/**
 * Cancels an unpaid DRAFT order: fails the payment and gives back any coupon
 * usage or loyalty reward reservation made when the order was created.
 */
export async function cancelJuiceOrder(input: { orderId?: string; orderNo?: string; reason: string }) {
  const order = await prisma.order.findFirst({
    where: input.orderId ? { id: input.orderId } : { orderNo: input.orderNo ?? "" },
  });
  if (!order || order.status !== "DRAFT") return false;

  const changed = await prisma.$transaction(async (tx) => {
    const marked = await tx.order.updateMany({
      where: { id: order.id, status: "DRAFT" },
      data: { status: "CANCELLED", fulfillmentStatus: "CANCELLED" },
    });
    if (!marked.count) return false;

    await tx.payment.updateMany({
      where: { orderId: order.id, provider: "JUICE", status: "PENDING" },
      data: { status: "FAILED" },
    });

    const usage = await tx.couponUsage.findUnique({ where: { orderId: order.id } });
    if (usage) {
      await tx.couponUsage.delete({ where: { id: usage.id } });
      await tx.coupon.update({ where: { id: usage.couponId }, data: { usedCount: { decrement: 1 } } });
    }

    const redemptions = await tx.redemption.findMany({ where: { orderId: order.id, revertedAt: null } });
    for (const redemption of redemptions) {
      await tx.redemption.update({ where: { id: redemption.id }, data: { revertedAt: new Date() } });
      const reward = await tx.reward.findUnique({
        where: { id: redemption.rewardId },
        include: { rule: true, customer: { select: { totalVisits: true } } },
      });
      if (!reward) continue;
      const now = Date.now();
      const welcomeBlocked =
        reward.rule.type === "WELCOME" &&
        (reward.customer.totalVisits > 0 || welcomeExpired(reward.issuedAt, reward.expiresAt, now));
      if (reward.expiresAt.getTime() <= now || welcomeBlocked) {
        await tx.reward.updateMany({
          where: { id: reward.id, status: "REDEEMED" },
          data: { status: "EXPIRED" },
        });
      } else {
        await tx.reward.updateMany({
          where: { id: reward.id, status: "REDEEMED" },
          data: { status: "AVAILABLE", redeemedAt: null },
        });
      }
    }

    await tx.auditLog.create({
      data: {
        actorType: "CUSTOMER",
        actorId: order.customerId,
        action: "payment.juice.cancelled",
        entity: "Order",
        entityId: order.id,
        data: { orderNo: order.orderNo, reason: input.reason },
      },
    });
    return true;
  });

  return changed;
}

/** Housekeeping for abandoned hosted checkouts (DRAFT + PENDING Juice >24h). */
export async function cancelStaleJuiceOrders(maxAgeHours = 24) {
  const cutoff = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000);
  const stale = await prisma.order.findMany({
    where: {
      status: "DRAFT",
      channel: { in: ["PICKUP", "DELIVERY"] },
      createdAt: { lt: cutoff },
      payments: { some: { provider: "JUICE", status: "PENDING" } },
    },
    select: { id: true },
    take: 100,
  });
  let cancelled = 0;
  for (const order of stale) {
    if (await cancelJuiceOrder({ orderId: order.id, reason: "Payment window expired" })) cancelled++;
  }
  return cancelled;
}
