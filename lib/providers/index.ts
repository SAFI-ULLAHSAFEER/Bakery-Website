import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { PaymentProvider, Prisma } from "@prisma/client";

export type OutboxChannel = "WHATSAPP" | "SMS" | "EMAIL";

export type QueueNotificationInput = {
  customerId?: string | null;
  recipient?: string | null;
  channel: OutboxChannel;
  event: string;
  payload: Record<string, unknown>;
};

export async function queueNotification(input: QueueNotificationInput) {
  const live = process.env.MESSAGING_MODE === "live";
  const missingCredentials =
    (input.channel === "WHATSAPP" && !process.env.WHATSAPP_ACCESS_TOKEN) ||
    (input.channel === "SMS" && !process.env.SMS_API_KEY) ||
    (input.channel === "EMAIL" && !process.env.EMAIL_API_KEY);

  const status = !live ? "SENT" : missingCredentials ? "SKIPPED" : "QUEUED";
  const error = !live
    ? null
    : missingCredentials
      ? `Live ${input.channel.toLowerCase()} mode requires provider credentials in environment variables.`
      : "Queued for live provider dispatch.";

  try {
    return await prisma.notification.create({
      data: {
        customerId: input.customerId ?? null,
        recipient: input.recipient ?? null,
        channel: input.channel,
        event: input.event,
        payload: input.payload as Prisma.InputJsonValue,
        status,
        mode: live ? "LIVE" : "SANDBOX",
        providerRef: `SND-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
        error,
      },
    });
  } catch (err) {
    console.error("Failed to queue notification", err);
    return null;
  }
}

export type ChargeResult = {
  status: "PAID" | "PENDING";
  providerRef: string;
  mode: "SANDBOX" | "LIVE";
};

export async function chargePayment(input: {
  provider: PaymentProvider;
  amount: number;
  reference: string;
}): Promise<ChargeResult> {
  const live = process.env.PAYMENT_MODE === "live";
  const ref = `SBX-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

  if (!live) {
    return { status: "PAID", providerRef: ref, mode: "SANDBOX" };
  }

  if (input.provider === "JUICE") {
    if (!process.env.JUICE_CLIENT_ID || !process.env.JUICE_CLIENT_SECRET) {
      throw new Error("Juice live mode requires JUICE_CLIENT_ID and JUICE_CLIENT_SECRET.");
    }
    throw new Error(
      "Juice live checkout is not enabled in this build. Add the Juice merchant integration in lib/providers/index.ts and provide the shop callback URL."
    );
  }

  return { status: "PAID", providerRef: `LIVE-${crypto.randomBytes(4).toString("hex").toUpperCase()}`, mode: "LIVE" };
}

export function buildWhatsAppLink(message: string) {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "23058123456";
  return `https://wa.me/${number.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(message)}`;
}
