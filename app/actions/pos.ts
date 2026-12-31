"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { rateLimit, requestIp, tooManyMessage } from "@/lib/rate-limit";
import { cancelOrder, createPosOrder, quoteOrder } from "@/lib/services/orders";
import { resolveCustomerToken } from "@/lib/services/qr";
import { buildOrderClaimPath } from "@/lib/services/claims";
import { normalizeMobile } from "@/lib/mobile";
import { round2 } from "@/lib/money";
import type { PaymentProvider } from "@prisma/client";
import { redeemableRewardWhere, welcomeAlreadyUsed } from "@/lib/security/welcome";

export type PosCustomer = {
  id: string;
  name: string;
  mobile: string;
  publicId: string;
  stampsBalance: number;
  pointsBalance: number;
  totalVisits: number;
  rewards: { id: string; code: string; name: string }[];
};

export type PosLookupState = { error?: string; customer?: PosCustomer };

export type PosCheckoutState = {
  error?: string;
  outcome?: {
    orderId: string;
    orderNo: string;
    total: number;
    subtotal: number;
    discount: number;
    stampsEarned: number;
    pointsEarned: number;
    stampsBalance: number | null;
    pointsBalance: number | null;
    customerName: string | null;
    stampRewardCode: string | null;
    welcomeRewardCode: string | null;
    claimPath: string | null;
  };
};

function field(fd: FormData, key: string) {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function customerPayload(customerId: string): Promise<PosCustomer | null> {
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer || customer.deletedAt) return null;

  const rewards = await prisma.reward.findMany({
    // The till redeems through discountForReward, so the list must not offer a
    // welcome discount that path is going to refuse.
    where: redeemableRewardWhere({
      customerId,
      totalVisits: customer.totalVisits,
      welcomeUsed: await welcomeAlreadyUsed(prisma, customerId),
    }),
    include: { rule: true },
    orderBy: { expiresAt: "asc" },
  });

  return {
    id: customer.id,
    name: customer.name,
    mobile: customer.mobile,
    publicId: customer.publicId,
    stampsBalance: customer.stampsBalance,
    pointsBalance: customer.pointsBalance,
    totalVisits: customer.totalVisits,
    rewards: rewards.map((reward) => ({ id: reward.id, code: reward.code, name: reward.rule.name })),
  };
}

export async function lookupCustomerAction(_prev: PosLookupState, formData: FormData): Promise<PosLookupState> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "pos")) return { error: "Session expired. Sign in again." };

  const ip = await requestIp();
  const limit = await rateLimit(`pos:lookup:${staff.id}:${ip}`, { limit: 30, windowMs: 60 * 1000, lockMs: 60 * 1000 });
  if (!limit.ok) return { error: tooManyMessage(limit.retryAfter) };

  const query = field(formData, "query");
  if (!query) return { error: "Enter a mobile number or customer ID." };

  const mobile = normalizeMobile(query);
  const customer = await prisma.customer.findFirst({
    where: mobile
      ? { mobile }
      : { OR: [{ publicId: query.toUpperCase() }, { email: query.toLowerCase() }] },
  });
  if (!customer) return { error: "No customer found for that search." };

  const payload = await customerPayload(customer.id);
  if (!payload) return { error: "This customer account is not active." };

  await prisma.auditLog.create({
    data: { actorType: "STAFF", actorId: staff.id, action: "pos.customer_lookup", entity: "Customer", entityId: customer.id },
  });
  return { customer: payload };
}

export async function resolveCustomerQrAction(token: string): Promise<PosLookupState> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "pos")) return { error: "Session expired. Sign in again." };

  const limit = await rateLimit(`pos:qr:${staff.id}`, { limit: 60, windowMs: 60 * 1000, lockMs: 60 * 1000 });
  if (!limit.ok) return { error: tooManyMessage(limit.retryAfter) };

  const resolved = await resolveCustomerToken(token);
  if (!resolved.ok) return { error: resolved.error };

  const payload = await customerPayload(resolved.customer.id);
  if (!payload) return { error: "This customer account is not active." };

  await prisma.auditLog.create({
    data: {
      actorType: "STAFF",
      actorId: staff.id,
      action: "pos.customer_qr_resolve",
      entity: "Customer",
      entityId: resolved.customer.id,
      data: { branchId: staff.branches[0]?.branchId ?? null },
    },
  });
  return { customer: payload };
}

export async function posCheckoutAction(_prev: PosCheckoutState, formData: FormData): Promise<PosCheckoutState> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "pos")) return { error: "Session expired. Sign in again." };

  const branchId = field(formData, "branchId");
  const assigned = staff.role === "OWNER" ? true : staff.branches.some((b) => b.branchId === branchId);
  if (!branchId || !assigned) return { error: "Select a branch assigned to you." };

  const payment = field(formData, "payment");
  const paymentProvider: PaymentProvider =
    payment === "CARD_TERMINAL" ? "CARD_TERMINAL" : payment === "JUICE" ? "JUICE" : "CASH";
  const customerId = field(formData, "customerId") || null;
  const couponCode = field(formData, "coupon") || null;
  const rewardId = field(formData, "rewardId") || null;
  const notes = field(formData, "notes") || null;
  const idempotencyKey = field(formData, "idempotencyKey") || crypto.randomUUID();

  // Phone orders and WhatsApp orders are keyed in here, so the till needs the
  // same collect date the website form collects.
  const scheduleRaw = field(formData, "scheduledFor");
  let scheduledFor: Date | null = null;
  if (scheduleRaw) {
    const [datePart, timePart] = scheduleRaw.split("T");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart ?? "") || !/^\d{2}:\d{2}$/.test(timePart ?? "")) {
      return { error: "Choose a valid collect date and time." };
    }
    scheduledFor = new Date(`${datePart}T${timePart}:00+04:00`);
    if (Number.isNaN(scheduledFor.getTime())) return { error: "Choose a valid collect date and time." };
  }

  let items: { productId: string; quantity: number }[];
  try {
    const parsed = JSON.parse(field(formData, "items") || "[]") as { productId?: string; quantity?: number }[];
    items = parsed
      .filter((item) => typeof item.productId === "string" && Number(item.quantity) > 0)
      .map((item) => ({ productId: item.productId as string, quantity: Math.min(Math.trunc(Number(item.quantity)), 30) }));
  } catch {
    return { error: "Could not read the cart." };
  }
  if (!items.length) return { error: "Add at least one item." };

  const branch = await prisma.branch.findUnique({ where: { id: branchId } });
  if (!branch) return { error: "Branch not found." };

  const subtotal = await (async () => {
    const products = await prisma.product.findMany({ where: { id: { in: items.map((i) => i.productId) } } });
    const byId = new Map(products.map((p) => [p.id, Number(p.price)]));
    return round2(items.reduce((sum, item) => sum + (byId.get(item.productId) ?? 0) * item.quantity, 0));
  })();

  try {
    const outcome = await createPosOrder({
      staffId: staff.id,
      branchId,
      customerId,
      items,
      paymentProvider,
      couponCode,
      rewardId,
      notes,
      scheduledFor,
      idempotencyKey,
    });

    const customer = customerId ? await prisma.customer.findUnique({ where: { id: customerId } }) : null;

    return {
      outcome: {
        orderId: outcome.orderId,
        orderNo: outcome.orderNo,
        total: outcome.total,
        subtotal,
        discount: round2(subtotal - outcome.total),
        stampsEarned: outcome.stampsEarned,
        pointsEarned: outcome.pointsEarned,
        stampsBalance: outcome.stampsBalance,
        pointsBalance: outcome.pointsBalance,
        customerName: customer?.name ?? null,
        stampRewardCode: outcome.stampRewardCode,
        welcomeRewardCode: outcome.welcomeRewardCode,
        claimPath: customerId ? null : buildOrderClaimPath(outcome.orderId),
      },
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Checkout failed." };
  }
}

export type PosCancelState = { error?: string; success?: string };

export async function cancelPosOrderAction(orderId: string): Promise<PosCancelState> {
  const staff = await getCurrentStaff();
  if (!staff || !(can(staff, "pos") || can(staff, "kitchen") || can(staff, "orders"))) {
    return { error: "Session expired. Sign in again." };
  }
  if (typeof orderId !== "string" || !orderId) return { error: "Order not found." };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, orderNo: true, status: true, fulfillmentStatus: true, branchId: true },
  });
  if (!order) return { error: "Order not found." };
  if (order.status !== "PAID") return { error: "This order is already cancelled or refunded." };
  if (order.fulfillmentStatus === "COLLECTED") {
    return { error: "This order was already handed over and cannot be cancelled." };
  }
  if (staff.role !== "OWNER" && !staff.branches.some((b) => b.branchId === order.branchId)) {
    return { error: "This order belongs to another branch." };
  }

  try {
    await cancelOrder({ orderId: order.id, staffId: staff.id, reason: "Cancelled from till" });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Cancel failed." };
  }

  revalidatePath("/staff/kitchen");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/reports");
  revalidatePath("/admin");
  return { success: `Order ${order.orderNo} cancelled.` };
}

export type PosQuoteState = {
  subtotal: number;
  discount: number;
  total: number;
  couponError?: string;
  rewardError?: string;
  error?: string;
};

export async function posQuoteAction(input: {
  items: { productId: string; quantity: number }[];
  couponCode?: string;
  rewardId?: string;
  customerId?: string;
}): Promise<PosQuoteState> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "pos")) return { subtotal: 0, discount: 0, total: 0, error: "Session expired. Sign in again." };

  const items = (input.items ?? [])
    .filter((item) => typeof item.productId === "string" && Number(item.quantity) > 0)
    .map((item) => ({ productId: item.productId, quantity: Math.min(Math.trunc(Number(item.quantity)), 30) }));
  if (!items.length) return { subtotal: 0, discount: 0, total: 0 };

  try {
    const quote = await quoteOrder({
      items,
      couponCode: input.couponCode?.trim() || null,
      rewardId: input.rewardId || null,
      customerId: input.customerId || null,
      allowGuest: true,
    });
    return {
      subtotal: quote.subtotal,
      discount: quote.discountTotal,
      total: quote.total,
      couponError: quote.couponError ?? undefined,
      rewardError: quote.rewardError ?? undefined,
    };
  } catch (error) {
    return { subtotal: 0, discount: 0, total: 0, error: error instanceof Error ? error.message : "Could not price the cart." };
  }
}

export type PosProductsPayload = {
  id: string;
  name: string;
  price: number;
  image: string | null;
  category: string;
}[];

export async function loadPosProductsAction(): Promise<PosProductsPayload> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "pos")) return [];
  const products = await prisma.product.findMany({
    where: { isAvailable: true },
    include: { category: true },
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
  });
  return products.map((product) => ({
    id: product.id,
    name: product.nameEn,
    price: Number(product.price),
    image: product.image,
    category: product.category.nameEn,
  }));
}

