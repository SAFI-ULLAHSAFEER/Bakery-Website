"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { verifyOrderClaimToken } from "@/lib/services/claims";
import { awardForOrder, notifyStampHalfway } from "@/lib/services/loyalty";
import { rateLimit, requestIp, tooManyMessage } from "@/lib/rate-limit";

export type ClaimState = {
  error?: string;
  success?: boolean;
  stampsEarned?: number;
  pointsEarned?: number;
  stampsBalance?: number;
  pointsBalance?: number;
  rewardCode?: string | null;
};

export async function claimOrderAction(_prev: ClaimState, formData: FormData): Promise<ClaimState> {
  const customer = await getCurrentCustomer();
  if (!customer) return { error: "Sign in again to collect this visit." };

  const orderId = String(formData.get("orderId") ?? "").trim();
  const token = String(formData.get("token") ?? "").trim();

  if (!orderId || !verifyOrderClaimToken(orderId, token)) {
    return { error: "This claim link is invalid or has expired." };
  }

  const ip = await requestIp();
  const limit = await rateLimit(`claim:${customer.id}:${ip}`, { limit: 20, windowMs: 60 * 1000, lockMs: 60 * 1000 });
  if (!limit.ok) return { error: tooManyMessage(limit.retryAfter) };

  try {
    const award = await prisma.$transaction(async (tx) => {
      const linked = await tx.order.updateMany({
        where: { id: orderId, customerId: null, status: "PAID" },
        data: { customerId: customer.id },
      });
      if (linked.count === 0) throw new Error("CLAIM_UNAVAILABLE");

      const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, select: { total: true } });
      const result = await awardForOrder(tx, {
        customerId: customer.id,
        orderId,
        orderTotal: Number(order.total),
      });

      await tx.auditLog.create({
        data: {
          actorType: "CUSTOMER",
          actorId: customer.id,
          action: "order.claim",
          entity: "Order",
          entityId: orderId,
        },
      });

      return result;
    });

    if (award.halfwayReached && award.stampsBalance !== null) {
      await notifyStampHalfway(customer.id, award.stampsBalance);
    }

    return {
      success: true,
      stampsEarned: award.stampsEarned,
      pointsEarned: award.pointsEarned,
      stampsBalance: award.stampsBalance,
      pointsBalance: award.pointsBalance,
      rewardCode: award.stampRewardCode,
    };
  } catch (error) {
    if (error instanceof Error && error.message === "CLAIM_UNAVAILABLE") {
      const order = await prisma.order.findUnique({ where: { id: orderId }, select: { customerId: true } });
      if (!order) return { error: "This order could not be found." };
      if (order.customerId === customer.id) return { error: "This visit is already on your card." };
      if (order.customerId) return { error: "This visit has already been collected." };
      return { error: "This order is not ready to collect yet." };
    }
    return { error: "Could not collect this visit. Please ask the counter for help." };
  }
}
