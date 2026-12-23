import { prisma } from "@/lib/prisma";
import { queueNotification } from "@/lib/providers";
import { buildOrderTrackPath } from "@/lib/services/tracking";
import { notifyStampHalfway } from "@/lib/services/loyalty";

export type OrderAwardInfo = {
  pointsEarned: number;
  stampsBalance: number | null;
  pointsBalance: number | null;
  stampRewardCode: string | null;
  welcomeRewardCode: string | null;
  halfwayReached?: boolean;
};

export type OrderNotifyInput = {
  orderId: string;
  customerId: string | null;
  orderNo: string;
  total: number;
  award: OrderAwardInfo;
  guestName?: string | null;
  guestEmail?: string | null;
  channel: "POS" | "PICKUP" | "DELIVERY";
  items?: { name: string; quantity: number }[];
  scheduledFor?: Date | null;
};

function verificationConsent(channel: "WHATSAPP" | "SMS" | "EMAIL") {
  return channel === "WHATSAPP" ? "MARKETING_WHATSAPP" : channel === "SMS" ? "MARKETING_SMS" : "MARKETING_EMAIL";
}

function validEmail(value: string | null | undefined) {
  const email = value?.trim();
  return email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export async function notifyOrderFulfillment(input: {
  orderId: string;
  status: "READY" | "COLLECTED";
}) {
  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: {
      customer: true,
      items: { select: { nameSnapshot: true, quantity: true }, orderBy: { id: "asc" } },
    },
  });
  if (!order || order.status !== "PAID") return;

  const guestEmail = order.notes?.match(/^Email:\s*(.+)$/m)?.[1]?.trim() ?? null;
  const email = order.customer?.email ?? validEmail(guestEmail);
  if (!email) return;

  const name = order.customer?.name ?? order.notes?.match(/^Customer:\s*(.+)$/m)?.[1]?.trim() ?? "";
  const firstName = name.split(" ")[0] || "";
  const locale = order.customer?.locale ?? "en";

  await queueNotification({
    customerId: order.customerId,
    recipient: email,
    channel: "EMAIL",
    event: input.status === "READY" ? "order.ready" : "order.collected",
    payload: {
      name,
      firstName,
      locale,
      orderNo: order.orderNo,
      channel: order.channel,
      items: order.items.map((item) => ({ name: item.nameSnapshot, quantity: item.quantity })),
      trackPath: buildOrderTrackPath(order.id, locale),
    },
  });
}

export async function notifyOrder(input: OrderNotifyInput) {
  const customer = input.customerId
    ? await prisma.customer.findUnique({ where: { id: input.customerId }, include: { consents: true } })
    : null;
  const email = customer?.email ?? validEmail(input.guestEmail);
  const name = customer?.name ?? input.guestName?.trim() ?? "";
  const firstName = name.split(" ")[0] || "";

  if (email) {
    await queueNotification({
      customerId: input.customerId,
      recipient: email,
      channel: "EMAIL",
      event: "order.confirmation",
      payload: {
        name,
        firstName,
        locale: customer?.locale ?? "en",
        orderNo: input.orderNo,
        total: input.total,
        channel: input.channel,
        items: input.items ?? [],
        scheduledFor: input.scheduledFor?.toISOString() ?? null,
        trackPath: buildOrderTrackPath(input.orderId, customer?.locale ?? "en"),
        stampsBalance: input.award.stampsBalance,
        pointsBalance: input.award.pointsBalance,
      },
    });
  }

  if (!customer) return;

  const consent = customer.consents.find((c) => c.type === verificationConsent("WHATSAPP"));
  if (consent?.granted) {
    await queueNotification({
      customerId: customer.id,
      recipient: customer.mobile,
      channel: "WHATSAPP",
      event: "order.confirmation",
      payload: {
        message: `Thanks ${firstName}! Order ${input.orderNo} — Rs ${input.total.toFixed(0)}. You earned 1 stamp and ${input.award.pointsEarned} points. — LAAM`,
        orderNo: input.orderNo,
        total: input.total,
        locale: customer.locale,
        stampsBalance: input.award.stampsBalance,
        pointsBalance: input.award.pointsBalance,
      },
    });
  }

  if (input.award.stampRewardCode || input.award.welcomeRewardCode) {
    const code = input.award.stampRewardCode ?? input.award.welcomeRewardCode;
    await queueNotification({
      customerId: customer.id,
      recipient: customer.email ?? customer.mobile,
      channel: customer.email ? "EMAIL" : "SMS",
      event: "loyalty.reward_earned",
      payload: {
        message: input.award.stampRewardCode
          ? "Your stamp card is complete! A free wrap reward is in your LAAM account."
          : "Welcome to the LAAM loyalty club — your welcome discount is ready.",
        rewardCode: code,
        locale: customer.locale,
      },
    });
  }

  if (input.award.halfwayReached && input.award.stampsBalance !== null) {
    await notifyStampHalfway(customer.id, input.award.stampsBalance);
  }
}
