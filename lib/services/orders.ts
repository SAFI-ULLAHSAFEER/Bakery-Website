import { prisma } from "@/lib/prisma";
import type { PaymentProvider, Prisma } from "@prisma/client";
import { awardForOrder, discountForReward, redeemReward } from "@/lib/services/loyalty";
import { chargePayment } from "@/lib/providers";
import { notifyOrder } from "@/lib/services/order-notify";
import { juiceLive, refundJuiceOrder } from "@/lib/providers/juice";
import { startJuicePayment, cancelJuiceOrder } from "@/lib/services/juice";
import { orderNo as makeOrderNo } from "@/lib/services/ids";
import { round2 } from "@/lib/money";
import { ONE_OFFER_MESSAGE, WELCOME_RULE_KEY, welcomeActiveCutoff, welcomeExpired } from "@/lib/security/welcome";

const WELCOME_COUPON_CODE = "WELCOME10";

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
  paymentUrl: string | null;
  paymentMode: "SANDBOX" | "LIVE" | null;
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

export type OrderQuote = {
  subtotal: number;
  couponDiscount: number;
  rewardDiscount: number;
  discountTotal: number;
  deliveryFee: number;
  total: number;
  couponError: string | null;
  rewardError: string | null;
};

export async function quoteOrder(input: {
  items: CartItemInput[];
  couponCode?: string | null;
  rewardId?: string | null;
  customerId?: string | null;
  deliveryFee?: number;
  allowGuest?: boolean;
}): Promise<OrderQuote> {
  const priced = await priceItems(input.items);
  const subtotal = round2(priced.reduce((sum, item) => sum + item.lineTotal, 0));
  const deliveryFee = round2(input.deliveryFee ?? 0);

  return prisma.$transaction(async (tx) => {
    const hasCoupon = Boolean(input.couponCode?.trim());
    const hasReward = Boolean(input.rewardId);
    if (hasCoupon && hasReward) {
      return {
        subtotal,
        couponDiscount: 0,
        rewardDiscount: 0,
        discountTotal: 0,
        deliveryFee,
        total: round2(subtotal + deliveryFee),
        couponError: ONE_OFFER_MESSAGE,
        rewardError: ONE_OFFER_MESSAGE,
      };
    }

    let couponDiscount = 0;
    let couponError: string | null = null;
    if (hasCoupon && input.couponCode?.trim()) {
      try {
        const evaluated = await evaluateCoupon(tx, {
          code: input.couponCode,
          subtotal,
          customerId: input.customerId,
          allowGuest: input.allowGuest ?? false,
        });
        couponDiscount = evaluated.discount;
      } catch (error) {
        couponError = error instanceof Error ? error.message : "Coupon code is not valid.";
      }
    }

    let rewardDiscount = 0;
    let rewardError: string | null = null;
    if (hasReward && input.rewardId) {
      if (!input.customerId) {
        rewardError = "Select a customer before applying a loyalty reward.";
      } else {
        try {
          const preview = await discountForReward(tx, input.rewardId, input.customerId, subtotal - couponDiscount);
          rewardDiscount = preview.discount;
        } catch (error) {
          rewardError = error instanceof Error ? error.message : "This reward cannot be applied.";
        }
      }
    }

    const discountTotal = round2(couponDiscount + rewardDiscount);
    return {
      subtotal,
      couponDiscount,
      rewardDiscount,
      discountTotal,
      deliveryFee,
      total: round2(Math.max(0, subtotal - discountTotal) + deliveryFee),
      couponError,
      rewardError,
    };
  });
}

async function evaluateCoupon(
  tx: Prisma.TransactionClient,
  input: { code: string; subtotal: number; customerId?: string | null; allowGuest?: boolean }
) {
  const code = input.code.trim().toUpperCase();
  const isWelcome = code === WELCOME_COUPON_CODE;
  if (!input.customerId && !input.allowGuest) throw new Error("Sign in to your account to use a coupon code.");
  if (isWelcome && !input.customerId) throw new Error("Sign in to your account to use this welcome offer.");

  const coupon = await tx.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) throw new Error("Coupon code is not valid.");
  const now = new Date();
  if (coupon.validFrom > now || coupon.validTo < now) throw new Error("This coupon has expired.");
  if (input.subtotal < Number(coupon.minSpend)) throw new Error(`Minimum spend for this coupon is Rs ${Number(coupon.minSpend)}.`);
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) throw new Error("This coupon has reached its usage limit.");

  const perCustomer = coupon.maxUsesPerCustomer ?? 1;
  if (input.customerId) {
    const used = await tx.couponUsage.count({ where: { couponId: coupon.id, customerId: input.customerId } });
    if (used >= perCustomer) throw new Error("You have already used this coupon.");
  }

  let welcomeRewardId: string | null = null;
  if (isWelcome) {
    if (!input.customerId) throw new Error("Sign in to your account to use this welcome offer.");
    const customer = await tx.customer.findUnique({
      where: { id: input.customerId },
      select: { totalVisits: true },
    });
    if (!customer) throw new Error("Sign in to your account to use this welcome offer.");
    if (customer.totalVisits > 0) throw new Error("Welcome discount is only valid on your first order.");
    const prior = await tx.redemption.findFirst({
      where: {
        customerId: input.customerId,
        revertedAt: null,
        reward: { rule: { type: "WELCOME" } },
      },
      select: { id: true },
    });
    if (prior) throw new Error("Welcome discount can only be used once.");
    const welcomeRule = await tx.rewardRule.findUnique({ where: { key: WELCOME_RULE_KEY } });
    if (!welcomeRule?.isActive) throw new Error("This coupon code is not valid.");
    const reward = await tx.reward.findFirst({
      where: {
        customerId: input.customerId,
        ruleId: welcomeRule.id,
        status: "AVAILABLE",
        redeemedAt: null,
        expiresAt: { gt: now },
        issuedAt: { gte: welcomeActiveCutoff(now.getTime()) },
      },
      orderBy: { issuedAt: "asc" },
      select: { id: true, issuedAt: true, expiresAt: true },
    });
    if (!reward || welcomeExpired(reward.issuedAt, reward.expiresAt, now.getTime())) {
      throw new Error("Your welcome discount has expired or is not available.");
    }
    welcomeRewardId = reward.id;
  }

  const discount =
    coupon.type === "PERCENT" ? round2((input.subtotal * Number(coupon.value)) / 100) : round2(Number(coupon.value));
  return { coupon, discount: Math.min(discount, input.subtotal), perCustomer, welcomeRewardId };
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
  customerEmail?: string | null;
  deliveryAddress?: string | null;
  deferPayment?: boolean;
  payAtCollection?: boolean;
  locale?: string;
  baseUrl?: string;
}): Promise<OrderOutcome> {
  const existing = await prisma.order.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    include: { payments: { where: { provider: "JUICE" }, orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (existing) {
    let paymentUrl: string | null = null;
    let paymentMode: "SANDBOX" | "LIVE" | null = null;
    const pending = existing.payments.find((payment) => payment.status === "PENDING");
    if (existing.status === "DRAFT" && pending) {
      try {
        const started = await startJuicePayment({
          orderId: existing.id,
          orderNo: existing.orderNo,
          total: Number(existing.total),
          locale: input.locale ?? "en",
          baseUrl: input.baseUrl,
        });
        paymentUrl = started.url;
        paymentMode = started.mode;
      } catch {
        // The stored order stays payable; the customer can retry from support.
      }
    }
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
      paymentUrl,
      paymentMode,
      duplicate: true,
    };
  }

  if (input.couponCode?.trim() && input.rewardId) throw new Error(ONE_OFFER_MESSAGE);
  const priced = await priceItems(input.items);
  const subtotal = round2(priced.reduce((sum, item) => sum + item.lineTotal, 0));
  const deliveryFee = round2(input.deliveryFee ?? 0);
  const deferred = Boolean(input.deferPayment) && input.paymentProvider === "JUICE";
  const charge = deferred
    ? { status: "PENDING" as const, providerRef: null, mode: juiceLive() ? ("LIVE" as const) : ("SANDBOX" as const) }
    : await chargePayment({
        provider: input.paymentProvider,
        amount: subtotal + deliveryFee,
        reference: input.idempotencyKey,
      });

  const result = await prisma.$transaction(async (tx) => {
    let couponDiscount = 0;
    let couponId: string | null = null;
    let couponCode: string | null = null;
    let maxUsesPerCustomer: number | null = null;
    let welcomeRewardId: string | null = null;
    if (input.couponCode?.trim()) {
      if (input.rewardId) throw new Error(ONE_OFFER_MESSAGE);
      const evaluated = await evaluateCoupon(tx, {
        code: input.couponCode,
        subtotal,
        customerId: input.customerId,
        allowGuest: input.channel === "POS",
      });
      couponDiscount = evaluated.discount;
      couponId = evaluated.coupon.id;
      couponCode = evaluated.coupon.code;
      maxUsesPerCustomer = evaluated.perCustomer;
      welcomeRewardId = evaluated.welcomeRewardId;
    }

    let rewardDiscount = 0;
    if (input.rewardId) {
      if (input.couponCode?.trim()) throw new Error(ONE_OFFER_MESSAGE);
      if (!input.customerId) throw new Error("Select a customer before applying a loyalty reward.");
      const preview = await discountForReward(tx, input.rewardId, input.customerId, subtotal - couponDiscount);
      rewardDiscount = preview.discount;
    }

    const discountTotal = round2(couponDiscount + rewardDiscount);
    const total = round2(Math.max(0, subtotal - discountTotal) + deliveryFee);
    const branch = await tx.branch.findUniqueOrThrow({ where: { id: input.branchId } });
    const orderNo = makeOrderNo(branch.code);
    const paid = charge.status === "PAID";
    // A counter order is accepted and queued for the kitchen, but no money has
    // changed hands, so the payment row stays PENDING and paidAt stays null.
    const moneyTaken = paid && !input.payAtCollection;

    let snapshotName = input.customerNameSnapshot ?? null;
    let snapshotMobile = input.customerMobileSnapshot ?? null;
    if (!snapshotName && input.customerId) {
      const holder = await tx.customer.findUnique({
        where: { id: input.customerId },
        select: { name: true, mobile: true },
      });
      snapshotName = holder?.name ?? null;
      snapshotMobile = snapshotMobile ?? holder?.mobile ?? null;
    }

    const notesParts = [input.notes?.trim()].filter(Boolean);
    if (input.deliveryAddress) notesParts.push(`Deliver to: ${input.deliveryAddress}`);
    if (input.customerNameSnapshot) notesParts.push(`Customer: ${input.customerNameSnapshot}`);
    if (input.customerMobileSnapshot) notesParts.push(`Mobile: ${input.customerMobileSnapshot}`);
    if (!input.customerId && input.customerEmail?.trim()) notesParts.push(`Email: ${input.customerEmail.trim()}`);

    const order = await tx.order.create({
      data: {
        orderNo,
        branchId: input.branchId,
        customerId: input.customerId ?? null,
        staffId: input.staffId ?? null,
        channel: input.channel,
        status: paid ? "PAID" : "DRAFT",
        fulfillmentStatus: "PENDING",
        subtotal,
        discountTotal,
        deliveryFee,
        total,
        couponCode,
        notes: notesParts.length ? notesParts.join("\n") : null,
        scheduledFor: input.scheduledFor ?? null,
        customerName: snapshotName,
        customerMobile: snapshotMobile,
        idempotencyKey: input.idempotencyKey,
        paidAt: moneyTaken ? new Date() : null,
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
            status: moneyTaken ? "PAID" : "PENDING",
            amount: total,
            providerRef: charge.providerRef,
            rawPayload: { sandbox: charge.mode === "SANDBOX" },
            paidAt: moneyTaken ? new Date() : null,
          },
        },
      },
    });

    if (couponId) {
      await tx.couponUsage.create({
        data: { couponId, customerId: input.customerId ?? null, orderId: order.id },
      });
      if (maxUsesPerCustomer !== null && input.customerId) {
        const used = await tx.couponUsage.count({ where: { couponId, customerId: input.customerId } });
        if (used > maxUsesPerCustomer) throw new Error("You have already used this coupon.");
      }
      const updated = await tx.coupon.update({
        where: { id: couponId },
        data: { usedCount: { increment: 1 } },
        select: { usedCount: true, maxUses: true },
      });
      if (updated.maxUses !== null && updated.usedCount > updated.maxUses) {
        throw new Error("This coupon has reached its usage limit.");
      }
    }

    if (welcomeRewardId && input.customerId) {
      const now = new Date();
      const claimed = await tx.reward.updateMany({
        where: {
          id: welcomeRewardId,
          customerId: input.customerId,
          status: "AVAILABLE",
          redeemedAt: null,
          expiresAt: { gt: now },
          issuedAt: { gte: welcomeActiveCutoff(now.getTime()) },
        },
        data: { status: "REDEEMED", redeemedAt: now, sourceOrderId: order.id },
      });
      if (claimed.count === 0) throw new Error("Your welcome discount has expired or was already used.");
      await tx.redemption.create({
        data: {
          rewardId: welcomeRewardId,
          orderId: order.id,
          branchId: input.branchId,
          customerId: input.customerId,
          staffId: input.staffId ?? null,
          discountAmount: couponDiscount,
        },
      });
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
      halfwayReached: false,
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

  let paymentUrl: string | null = null;
  let paymentMode: "SANDBOX" | "LIVE" | null = null;
  if (deferred) {
    try {
      const started = await startJuicePayment({
        orderId: result.order.id,
        orderNo: result.order.orderNo,
        total: Number(result.order.total),
        locale: input.locale ?? "en",
        baseUrl: input.baseUrl,
      });
      paymentUrl = started.url;
      paymentMode = started.mode;
    } catch (error) {
      await cancelJuiceOrder({ orderId: result.order.id, reason: "Could not start Juice checkout" });
      throw error;
    }
  }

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
    paymentUrl,
    paymentMode,
    duplicate: false,
  };

  if (!deferred) {
    await notifyOrder({
      orderId: outcome.orderId,
      customerId: outcome.customerId,
      orderNo: outcome.orderNo,
      total: outcome.total,
      award: {
        pointsEarned: outcome.pointsEarned,
        stampsBalance: outcome.stampsBalance,
        pointsBalance: outcome.pointsBalance,
        stampRewardCode: outcome.stampRewardCode,
        welcomeRewardCode: outcome.welcomeRewardCode,
        halfwayReached: result.award.halfwayReached,
      },
      guestName: input.customerNameSnapshot ?? null,
      guestEmail: input.customerEmail ?? null,
      channel: input.channel,
      items: priced.map((item) => ({ name: item.nameSnapshot, quantity: item.quantity })),
      scheduledFor: input.scheduledFor ?? null,
    });
  }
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
  scheduledFor?: Date | null;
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
    scheduledFor: input.scheduledFor ?? null,
    idempotencyKey: input.idempotencyKey,
  });
}

export async function createOnlineOrder(input: {
  branchId: string;
  customerId?: string | null;
  customerName: string;
  customerMobile: string;
  customerEmail?: string | null;
  channel: "PICKUP" | "DELIVERY";
  address?: string | null;
  items: CartItemInput[];
  paymentProvider: PaymentProvider;
  couponCode?: string | null;
  rewardId?: string | null;
  notes?: string | null;
  scheduledFor?: Date | null;
  idempotencyKey: string;
  deferPayment?: boolean;
  payAtCollection?: boolean;
  locale?: string;
  baseUrl?: string;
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
    payAtCollection: input.payAtCollection,
    customerNameSnapshot: input.customerId ? null : input.customerName,
    customerMobileSnapshot: input.customerId ? null : input.customerMobile,
    customerEmail: input.customerId ? null : input.customerEmail ?? null,
    deliveryAddress: input.address ?? null,
    deferPayment: input.deferPayment,
    locale: input.locale,
    baseUrl: input.baseUrl,
  });
}

async function reverseLoyaltyForOrder(
  tx: Prisma.TransactionClient,
  input: { order: { id: string; customerId: string | null; total: Prisma.Decimal }; staffId: string | null; reason: string }
) {
  const { order } = input;
  if (!order.customerId) return;
  const purchase = await tx.stampLedger.findUnique({
    where: { orderId_reason: { orderId: order.id, reason: "PURCHASE" } },
  });
  const points = await tx.pointsLedger.findUnique({
    where: { orderId_reason: { orderId: order.id, reason: "PURCHASE" } },
  });
  const customer = await tx.customer.findUniqueOrThrow({ where: { id: order.customerId } });

  if (!purchase) return;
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

export async function refundOrder(input: { orderId: string; staffId: string; reason: string }) {
  const existing = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: { payments: true },
  });
  if (!existing) throw new Error("Order not found.");
  if (existing.status !== "PAID") throw new Error("Only paid orders can be refunded.");

  const juicePayment = existing.payments.find(
    (payment) => payment.provider === "JUICE" && payment.mode === "LIVE" && payment.status === "PAID"
  );
  if (juicePayment && juiceLive()) {
    await refundJuiceOrder(existing.orderNo, Number(existing.total));
  }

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
    await reverseLoyaltyForOrder(tx, { order, staffId: input.staffId, reason: input.reason });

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

export async function cancelOrder(input: {
  orderId: string;
  staffId?: string | null;
  actorName?: string | null;
  reason: string;
}) {
  const existing = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: { payments: true },
  });
  if (!existing) throw new Error("Order not found.");
  if (existing.status !== "PAID") throw new Error("Only paid orders can be cancelled.");

  const juicePayment = existing.payments.find(
    (payment) => payment.provider === "JUICE" && payment.mode === "LIVE" && payment.status === "PAID"
  );
  if (juicePayment && juiceLive()) {
    await refundJuiceOrder(existing.orderNo, Number(existing.total));
  }

  const staff = input.staffId
    ? await prisma.staffUser.findUnique({ where: { id: input.staffId }, select: { name: true } })
    : null;
  const actorName = staff?.name ?? input.actorName ?? "System";

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: input.orderId } });
    if (!order) throw new Error("Order not found.");
    if (order.status !== "PAID") throw new Error("Only paid orders can be cancelled.");

    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "CANCELLED",
        fulfillmentStatus: "CANCELLED",
        cancelledAt: new Date(),
        cancelReason: input.reason,
        cancelledBy: actorName,
      },
    });
    // Only money actually taken becomes a refund; an unpaid counter order has nothing to return.
    await tx.payment.updateMany({ where: { orderId: order.id, status: "PAID" }, data: { status: "REFUNDED" } });
    await tx.redemption.updateMany({ where: { orderId: order.id, revertedAt: null }, data: { revertedAt: new Date() } });
    await reverseLoyaltyForOrder(tx, { order, staffId: input.staffId ?? null, reason: input.reason });

    await tx.auditLog.create({
      data: {
        actorType: input.staffId ? "STAFF" : "SYSTEM",
        actorId: input.staffId ?? null,
        action: "order.cancel",
        entity: "Order",
        entityId: order.id,
        data: { amount: Number(order.total), reason: input.reason, by: actorName },
      },
    });

    return order;
  });
}

/**
 * Orders nobody came back for. Measured from the last thing the shop promised
 * or did — the booked collect time, when the food was marked ready, when it was
 * paid for — so an advance order is never cancelled before its own due date.
 */
export async function cancelUncollectedOrders(graceDays = 7) {
  const cutoff = new Date(Date.now() - graceDays * 24 * 60 * 60 * 1000);
  const candidates = await prisma.order.findMany({
    where: {
      status: "PAID",
      channel: { in: ["PICKUP", "DELIVERY"] },
      fulfillmentStatus: { in: ["PENDING", "PREPARING", "READY"] },
      collectedAt: null,
      createdAt: { lt: cutoff },
    },
    select: { id: true, orderNo: true, scheduledFor: true, readyAt: true, paidAt: true, createdAt: true },
    take: 200,
  });

  let cancelled = 0;
  for (const order of candidates) {
    const due = [order.scheduledFor, order.readyAt, order.paidAt, order.createdAt].reduce(
      (best, date) => (date && (!best || date.getTime() > best.getTime()) ? date : best),
      null as Date | null
    );
    if (!due || due.getTime() > cutoff.getTime()) continue;
    await cancelOrder({
      orderId: order.id,
      staffId: null,
      actorName: "System",
      reason: `Auto-cancelled after ${graceDays} days uncollected`,
    });
    cancelled++;
  }
  return { checked: candidates.length, cancelled };
}
