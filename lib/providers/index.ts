import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { emailConfigured, notificationEmail, sendEmail } from "@/lib/providers/email";
import type { PaymentProvider, Prisma } from "@prisma/client";

export type OutboxChannel = "WHATSAPP" | "SMS" | "EMAIL";

export type QueueNotificationInput = {
  customerId?: string | null;
  recipient?: string | null;
  channel: OutboxChannel;
  event: string;
  payload: Record<string, unknown>;
};

function emailRecipient(value: string | null | undefined) {
  const recipient = value?.trim();
  return recipient && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient) ? recipient : null;
}

export async function queueNotification(input: QueueNotificationInput) {
  const live = process.env.MESSAGING_MODE === "live";
  const missingCredentials =
    (input.channel === "WHATSAPP" && !process.env.WHATSAPP_ACCESS_TOKEN) ||
    (input.channel === "SMS" && !process.env.SMS_API_KEY) ||
    (input.channel === "EMAIL" && !emailConfigured());

  const base = {
    customerId: input.customerId ?? null,
    recipient: input.recipient ?? null,
    channel: input.channel,
    event: input.event,
    payload: input.payload as Prisma.InputJsonValue,
    mode: (live ? "LIVE" : "SANDBOX") as "LIVE" | "SANDBOX",
  };

  try {
    if (!live) {
      return await prisma.notification.create({
        data: {
          ...base,
          status: "SENT",
          providerRef: `SND-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
        },
      });
    }

    if (missingCredentials) {
      return await prisma.notification.create({
        data: {
          ...base,
          status: "SKIPPED",
          providerRef: `SND-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
          error: `Live ${input.channel.toLowerCase()} mode requires provider credentials in environment variables.`,
        },
      });
    }

    if (input.channel === "EMAIL") {
      const to = emailRecipient(input.recipient);
      if (!to) {
        return await prisma.notification.create({
          data: {
            ...base,
            status: "SKIPPED",
            providerRef: `SND-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
            error: "No valid recipient email address.",
          },
        });
      }
      const content = notificationEmail(input.event, input.payload);
      try {
        const { messageId } = await sendEmail({ to, ...content });
        return await prisma.notification.create({
          data: { ...base, recipient: to, status: "SENT", providerRef: messageId || `MSG-${crypto.randomBytes(4).toString("hex").toUpperCase()}` },
        });
      } catch (err) {
        console.error("Email dispatch failed", err);
        return await prisma.notification.create({
          data: {
            ...base,
            status: "FAILED",
            providerRef: `SND-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
            error: err instanceof Error ? err.message : "Email dispatch failed.",
          },
        });
      }
    }

    return await prisma.notification.create({
      data: {
        ...base,
        status: "QUEUED",
        providerRef: `SND-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
        error: "Queued for live provider dispatch.",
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
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/[^0-9]/g, "");
  const number = digits.length >= 8 ? digits : "23057862535";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
