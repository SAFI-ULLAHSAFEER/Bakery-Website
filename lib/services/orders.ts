import { prisma } from "@/lib/prisma";
import type { PaymentProvider, Prisma } from "@prisma/client";
import { awardForOrder, discountForReward, redeemReward } from "@/lib/services/loyalty";
import { chargePayment, queueNotification } from "@/lib/providers";
import { orderNo as makeOrderNo } from "@/lib/services/ids";
import { round2 } from "@/lib/money";

export type CartItemInput = { productId: string; quantity: number };

export type OrderOutcome = {
  orderId: string;
  orderNo: string;
  total: number;
  customerId: string | null;
  stampsEarned: number;
  pointsEarned: number;
  stampsBalance: number | null;
  pointsBalance: number | null;
  stampRewardCode: string | null;
  welcomeRewardCode: string | null;
  rewardCode: string | null;
  rewardDiscount: number;
  duplicate: boolean;
};

type PricedItem = {
  productId: string;
  nameSnapshot: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

async function priceItems(items: CartItemInput[]): Promise<PricedItem[]> {
  if (!items.length) throw new Error("Cart is empty.");
  if (items.length > 40) throw new Error("Too many items in one order.");
  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) }, isAvailable: true },
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  return items.map((item) => {
    const product = byId.get(item.productId);
    if (!product) throw new Error("One of the products is no longer available.");
    const quantity = Math.min(Math.max(Math.trunc(item.quantity), 1), 30);
    const unitPrice = Number(product.price);
    return {
      productId: product.id,
      nameSnapshot: product.nameEn,
      unitPrice,
      quantity,
      lineTotal: round2(unitPrice * quantity),
    };
  });
}

async function evaluateCoupon(
  tx: Prisma.TransactionClient,
  input: { code: string; subtotal: number; customerId?: string | null }
) {
  const code = input.code.trim().toUpperCase();
  const coupon = await tx.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) throw new Error("Coupon code is not valid.");
  const now = new Date();
  if (coupon.validFrom > now || coupon.validTo < now) throw new Error("This coupon has expired.");
  if (input.subtotal < Number(coupon.minSpend)) throw new Error(`Minimum spend for this coupon is Rs ${Number(coupon.minSpend)}.`);
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) throw new Error("This coupon has reached its usage limit.");
  if (coupon.maxUsesPerCustomer !== null && input.customerId) {
    const used = await tx.couponUsage.count({ where: { couponId: coupon.id, customerId: input.customerId } });
    if (used >= coupon.maxUsesPerCustomer) throw new Error("You have already used this coupon.");
  }
  const discount =
    coupon.type === "PERCENT" ? round2((input.subtotal * Number(coupon.value)) / 100) : round2(Number(coupon.value));
  return { coupon, discount: Math.min(discount, input.subtotal) };
}

function verificationConsent(channel: "WHATSAPP" | "SMS" | "EMAIL") {
  return channel === "WHATSAPP" ? "MARKETING_WHATSAPP" : channel === "SMS" ? "MARKETING_SMS" : "MARKETING_EMAIL";
}

async function notifyOrder(customerId: string | null, orderNo: string, total: number, award: OrderOutcome) {
  if (!customerId) return;
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    include: { consents: true },
  });
  if (!customer) return;

  const consent = customer.consents.find((c) => c.type === verificationConsent("WHATSAPP"));
  if (consent?.granted) {
    await queueNotification({
      customerId,
      recipient: customer.mobile,
      channel: "WHATSAPP",
      event: "order.confirmation",
      payload: {
        message: `Thanks ${customer.name.split(" ")[0]}! Order ${orderNo} — Rs ${total.toFixed(0)}. You earned 1 stamp and ${award.pointsEarned} points.`,
        orderNo,
        total,
        stampsBalance: award.stampsBalance,
        pointsBalance: award.pointsBalance,
      },
    });
  }

  if (award.stampRewardCode || award.welcomeRewardCode) {
    const code = award.stampRewardCode ?? award.welcomeRewardCode;
    await queueNotification({
      customerId,
      recipient: customer.email ?? customer.mobile,
      channel: customer.email ? "EMAIL" : "SMS",
      event: "loyalty.reward_earned",
      payload: {
        message: award.stampRewardCode
          ? "Your stamp card is complete! A free bread reward is in your account."
          : "Welcome to the Bab-AlYemen loyalty club — your welcome discount is ready.",
        rewardCode: code,
      },
    });
  }
}

async function persistOrder(input: {
  staffId?: string | null;
  branchId: string;
  customerId?: string | null;
  channel: "POS" | "PICKUP" | "DELIVERY";
  items: CartItemInput[];
  paymentProvider: PaymentProvider;
  couponCode?: string | null;
  rewardId?: string | null;
  notes?: string | null;
  deliveryFee?: number;
  idempotencyKey: string;
  scheduledFor?: Date | null;
  customerNameSnapshot?: string | null;
  customerMobileSnapshot?: string | null;
  deliveryAddress?: string | null;
}): Promise<OrderOutcome> {
  const existing = await prisma.order.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
  if (existing) {
    return {
      orderId: existing.id,
      orderNo: existing.orderNo,
      total: Number(existing.total),
      customerId: existing.customerId,
      stampsEarned: 0,
      pointsEarned: 0,
      stampsBalance: null,
      pointsBalance: null,
      stampRewardCode: null,
      welcomeRewardCode: null,
      rewardCode: null,
      rewardDiscount: 0,
      duplicate: true,
    };
  }

  const priced = await priceItems(input.items);
  const subtotal = round2(priced.reduce((sum, item) => sum + item.lineTotal, 0));
  const deliveryFee = round2(input.deliveryFee ?? 0);
  const charge = await chargePayment({
    provider: input.paymentProvider,
    amount: subtotal + deliveryFee,
    reference: input.idempotencyKey,
  });

  const result = await prisma.$transaction(async (tx) => {
    let couponDiscount = 0;
    let couponId: string | null = null;
    let couponCode: string | null = null;
    if (input.couponCode?.trim()) {
      const evaluated = await evaluateCoupon(tx, {
        code: input.couponCode,
        subtotal,
        customerId: input.customerId,
      });
      couponDiscount = evaluated.discount;
      couponId = evaluated.coupon.id;
      couponCode = evaluated.coupon.code;
    }

    let rewardDiscount = 0;
    if (input.rewardId) {
      if (!input.customerId) throw new Error("Select a customer before applying a loyalty reward.");
      const preview = await discountForReward(tx, input.rewardId, input.customerId, subtotal - couponDiscount);
      rewardDiscount = preview.discount;
    }

    const discountTotal = round2(couponDiscount + rewardDiscount);
    const total = round2(Math.max(0, subtotal - discountTotal) + deliveryFee);
    const branch = await tx.branch.findUniqueOrThrow({ where: { id: input.branchId } });
    const orderNo = makeOrderNo(branch.code);
    const paid = charge.status === "PAID";

    const notesParts = [input.notes?.trim()].filter(Boolean);
    if (input.deliveryAddress) notesParts.push(`Deliver to: ${input.deliveryAddress}`);
    if (input.customerNameSnapshot) notesParts.push(`Customer: ${input.customerNameSnapshot}`);
    if (input.customerMobileSnapshot) notesParts.push(`Mobile: ${input.customerMobileSnapshot}`);

    const order = await tx.order.create({
      data: {
        orderNo,
        branchId: input.branchId,
        customerId: input.customerId ?? null,
        staffId: input.staffId ?? null,
        channel: input.channel,
        status: paid ? "PAID" : "DRAFT",
        subtotal,
        discountTotal,
        deliveryFee,
        total,
        couponCode,
        notes: notesParts.length ? notesParts.join("\n") : null,
        scheduledFor: input.scheduledFor ?? null,
        idempotencyKey: input.idempotencyKey,
        paidAt: paid ? new Date() : null,
        items: {
          create: priced.map((item) => ({
            productId: item.productId,
            nameSnapshot: item.nameSnapshot,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
          })),
        },
        payments: {
          create: {
            provider: input.paymentProvider,
            mode: charge.mode,
            status: paid ? "PAID" : "PENDING",
            amount: total,
            providerRef: charge.providerRef,
            rawPayload: { sandbox: charge.mode === "SANDBOX" },
            paidAt: paid ? new Date() : null,
          },
        },
      },
    });

    if (couponId) {
      await tx.couponUsage.create({
        data: { couponId, customerId: input.customerId ?? null, orderId: order.id },
      });
      await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });
    }

    let redeemedRewardCode: string | null = null;
    if (input.rewardId && input.customerId) {
      const redeemed = await redeemReward(tx, {
        rewardId: input.rewardId,
        orderId: order.id,
        branchId: input.branchId,
        customerId: input.customerId,
        staffId: input.staffId,
        subtotal: subtotal - couponDiscount,
      });
      redeemedRewardCode = redeemed.code;
    }

    let award = {
      awarded: false,
      stampsEarned: 0,
      pointsEarned: 0,
      stampsBalance: 0,
      pointsBalance: 0,
      stampRewardCode: null as string | null,
      welcomeRewardCode: null as string | null,
    };
    if (paid && input.customerId) {
      award = await awardForOrder(tx, {
        customerId: input.customerId,
        orderId: order.id,
        orderTotal: total,
        staffId: input.staffId,
      });
    }

    await tx.auditLog.create({
      data: {
        actorType: input.staffId ? "STAFF" : "CUSTOMER",
        actorId: input.staffId ?? input.customerId ?? null,
        action: "order.create",
        entity: "Order",
        entityId: order.id,
        data: { channel: input.channel, total, paid },
      },
    });

    return { order, award, rewardDiscount, redeemedRewardCode };
  });

  const outcome: OrderOutcome = {
    orderId: result.order.id,
    orderNo: result.order.orderNo,
    total: Number(result.order.total),
    customerId: input.customerId ?? null,
    stampsEarned: result.award.stampsEarned,
    pointsEarned: result.award.pointsEarned,
    stampsBalance: input.customerId ? result.award.stampsBalance : null,
    pointsBalance: input.customerId ? result.award.pointsBalance : null,
    stampRewardCode: result.award.stampRewardCode,
    welcomeRewardCode: result.award.welcomeRewardCode,
    rewardCode: result.redeemedRewardCode,
    rewardDiscount: result.rewardDiscount,
    duplicate: false,
  };

  await notifyOrder(outcome.customerId, outcome.orderNo, outcome.total, outcome);
  return outcome;
}

export async function createPosOrder(input: {
  staffId: string;
  branchId: string;
  customerId?: string | null;
  items: CartItemInput[];
  paymentProvider: PaymentProvider;
  couponCode?: string | null;
  rewardId?: string | null;
  notes?: string | null;
  idempotencyKey: string;
}) {
  if (!input.customerId && (input.rewardId || input.couponCode)) {
    // Coupons can be applied to walk-ins, rewards cannot.
    if (input.rewardId) throw new Error("Select a customer to redeem a reward.");
  }
  return persistOrder({
    staffId: input.staffId,
    branchId: input.branchId,
    customerId: input.customerId ?? null,
    channel: "POS",
    items: input.items,
    paymentProvider: input.paymentProvider,
    couponCode: input.couponCode,
    rewardId: input.rewardId,
    notes: input.notes,
    idempotencyKey: input.idempotencyKey,
  });
}

export async function createOnlineOrder(input: {
  branchId: string;
  customerId?: string | null;
  customerName: string;
  customerMobile: string;
  channel: "PICKUP" | "DELIVERY";
  address?: string | null;
  items: CartItemInput[];
  paymentProvider: PaymentProvider;
  couponCode?: string | null;
  rewardId?: string | null;
  notes?: string | null;
  scheduledFor?: Date | null;
  idempotencyKey: string;
}) {
  if (input.channel === "DELIVERY" && !input.address?.trim()) throw new Error("Delivery address is required.");
  const deliveryFee = input.channel === "DELIVERY" ? 50 : 0;
  return persistOrder({
    branchId: input.branchId,
    customerId: input.customerId ?? null,
    channel: input.channel,
    items: input.items,
    paymentProvider: input.paymentProvider,
    couponCode: input.couponCode,
    rewardId: input.rewardId,
    notes: input.notes,
    deliveryFee,
    scheduledFor: input.scheduledFor ?? null,
    idempotencyKey: input.idempotencyKey,
    customerNameSnapshot: input.customerId ? null : input.customerName,
    customerMobileSnapshot: input.customerId ? null : input.customerMobile,
    deliveryAddress: input.address ?? null,
  });
}

export async function refundOrder(input: { orderId: string; staffId: string; reason: string }) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: input.orderId } });
    if (!order) throw new Error("Order not found.");
    if (order.status !== "PAID") throw new Error("Only paid orders can be refunded.");

    const refund = await tx.refund.create({
      data: { orderId: order.id, amount: order.total, reason: input.reason, staffId: input.staffId },
    });
    await tx.order.update({ where: { id: order.id }, data: { status: "REFUNDED" } });
    await tx.payment.updateMany({ where: { orderId: order.id }, data: { status: "REFUNDED" } });
    await tx.redemption.updateMany({ where: { orderId: order.id, revertedAt: null }, data: { revertedAt: new Date() } });

    if (order.customerId) {
      const purchase = await tx.stampLedger.findUnique({
        where: { orderId_reason: { orderId: order.id, reason: "PURCHASE" } },
      });
      const points = await tx.pointsLedger.findUnique({
        where: { orderId_reason: { orderId: order.id, reason: "PURCHASE" } },
      });
      const customer = await tx.customer.findUniqueOrThrow({ where: { id: order.customerId } });

      if (purchase) {
        const stampsBalance = customer.stampsBalance - 1;
        await tx.stampLedger.create({
          data: {
            customerId: customer.id,
            orderId: order.id,
            delta: -1,
            balanceAfter: stampsBalance,
            reason: "REFUND_REVERSAL",
            staffId: input.staffId,
            note: input.reason,
          },
        });
        const pointsDelta = points ? -points.delta : 0;
        if (pointsDelta !== 0) {
          await tx.pointsLedger.create({
            data: {
              customerId: customer.id,
              orderId: order.id,
              delta: pointsDelta,
              balanceAfter: customer.pointsBalance + pointsDelta,
              reason: "REFUND_REVERSAL",
              staffId: input.staffId,
              note: input.reason,
            },
          });
        }
        await tx.customer.update({
          where: { id: customer.id },
          data: {
            stampsBalance,
            pointsBalance: { increment: pointsDelta },
            totalVisits: { decrement: 1 },
            totalSpend: { decrement: order.total },
          },
        });
      }
    }

    await tx.auditLog.create({
      data: {
        actorType: "STAFF",
        actorId: input.staffId,
        action: "order.refund",
        entity: "Order",
        entityId: order.id,
        data: { amount: Number(order.total), reason: input.reason },
      },
    });

    return refund;
  });
}
