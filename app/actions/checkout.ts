"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { createOnlineOrder, quoteOrder, type OrderQuote } from "@/lib/services/orders";
import { normalizeMobile } from "@/lib/mobile";
import { rateLimit, requestIp, tooManyMessage } from "@/lib/rate-limit";
import { isLocale } from "@/lib/i18n";
import { buildOrderTrackPath } from "@/lib/services/tracking";
import type { PaymentProvider } from "@prisma/client";

export type CheckoutState = {
  error?: string;
  outcome?: {
    orderNo: string;
    total: number;
    stampsEarned: number;
    pointsEarned: number;
    stampsBalance: number | null;
    pointsBalance: number | null;
    rewardCode: string | null;
    stampRewardCode: string | null;
    scheduledFor: string | null;
    trackPath: string;
    paymentUrl: string | null;
    paymentMode: "SANDBOX" | "LIVE" | null;
  };
};

function field(fd: FormData, key: string) {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function requestBaseUrl() {
  const configured = process.env.APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return undefined;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function quoteOrderAction(input: {
  items: { productId: string; quantity: number }[];
  couponCode?: string;
  rewardId?: string;
  deliveryFee?: number;
}): Promise<OrderQuote | null> {
  const customer = await getCurrentCustomer();
  const items = (input.items ?? [])
    .filter((item) => typeof item.productId === "string" && Number(item.quantity) > 0)
    .map((item) => ({ productId: item.productId, quantity: Math.min(Math.trunc(Number(item.quantity)), 30) }));
  if (!items.length) return null;
  try {
    return await quoteOrder({
      items,
      couponCode: input.couponCode?.trim() || null,
      rewardId: input.rewardId || null,
      customerId: customer?.id ?? null,
      deliveryFee: Math.max(0, Number(input.deliveryFee) || 0),
    });
  } catch {
    return null;
  }
}

export async function placeOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const customer = await getCurrentCustomer();
  const localeRaw = field(formData, "locale");
  const locale = isLocale(localeRaw) ? localeRaw : "en";

  const ip = await requestIp();
  const limit = await rateLimit(`order:${ip}`, { limit: 20, windowMs: 10 * 60 * 1000, lockMs: 10 * 60 * 1000 });
  if (!limit.ok) return { error: tooManyMessage(limit.retryAfter) };

  const channel = field(formData, "channel") === "DELIVERY" ? "DELIVERY" : "PICKUP";
  const payment = field(formData, "payment") === "JUICE" ? "JUICE" : "CASH";
  const address = field(formData, "address");
  const notes = field(formData, "notes");
  const couponCode = field(formData, "coupon");
  const rewardId = field(formData, "rewardId");
  const idempotencyKey = field(formData, "idempotencyKey") || crypto.randomUUID();

  let items: { productId: string; quantity: number }[];
  try {
    const parsed = JSON.parse(field(formData, "items") || "[]") as { productId?: string; quantity?: number }[];
    items = parsed
      .filter((item) => typeof item.productId === "string" && Number(item.quantity) > 0)
      .map((item) => ({ productId: item.productId as string, quantity: Math.min(Math.trunc(Number(item.quantity)), 30) }));
  } catch {
    return { error: "Your cart could not be read. Please reload the page." };
  }
  if (!items.length) return { error: "Your cart is empty." };

  const name = customer?.name ?? field(formData, "name");
  const mobileRaw = customer?.mobile ?? field(formData, "mobile");
  const mobile = customer ? customer.mobile : normalizeMobile(mobileRaw);
  const emailRaw = customer ? "" : field(formData, "email");

  if (!name || name.length < 2) return { error: "Enter your name." };
  if (!mobile) return { error: "Enter a valid Mauritian mobile number (8 digits)." };
  if (emailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) return { error: "Enter a valid email address." };
  if (channel === "DELIVERY" && address.length < 6) return { error: "Enter a delivery address." };
  if (rewardId && !customer) return { error: "Sign in to use a loyalty reward." };

  const scheduleRaw = field(formData, "scheduledFor");
  let scheduledFor: Date | null = null;
  if (scheduleRaw) {
    const [datePart, timePart] = scheduleRaw.split("T");
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart ?? "");
    const timeMatch = /^(\d{2}):(\d{2})$/.exec(timePart ?? "");
    if (!dateMatch || !timeMatch) return { error: "Choose a valid date and time." };
    const hour = Number(timeMatch[1]);
    const minute = Number(timeMatch[2]);
    if (hour < 10 || hour > 21 || (hour === 21 && minute > 30) || (minute !== 0 && minute !== 30)) {
      return { error: "Advance orders can be collected between 10:00 and 21:30." };
    }
    scheduledFor = new Date(`${datePart}T${timePart}:00+04:00`);
    const now = Date.now();
    if (Number.isNaN(scheduledFor.getTime()) || scheduledFor.getTime() < now + 20 * 60 * 1000) {
      return { error: "Choose a time at least 20 minutes from now." };
    }
    if (scheduledFor.getTime() > now + 7 * 24 * 60 * 60 * 1000) {
      return { error: "Advance orders can be scheduled up to 7 days ahead." };
    }
  }

  const branch = await prisma.branch.findFirst({ where: { isActive: true }, orderBy: { code: "asc" } });
  if (!branch) return { error: "Online ordering is unavailable right now." };

  const deferPayment = payment === "JUICE";
  // The website's cash option means "pay when I collect", not "money received".
  const payAtCollection = payment === "CASH";
  const baseUrl = deferPayment ? await requestBaseUrl() : undefined;

  try {
    const outcome = await createOnlineOrder({
      branchId: branch.id,
      customerId: customer?.id ?? null,
      customerName: name,
      customerMobile: mobile,
      customerEmail: emailRaw || null,
      channel,
      address: channel === "DELIVERY" ? address : null,
      items,
      paymentProvider: payment as PaymentProvider,
      couponCode: couponCode || null,
      rewardId: rewardId || null,
      notes: notes || null,
      scheduledFor,
      idempotencyKey,
      deferPayment,
      payAtCollection,
      locale,
      baseUrl,
    });

    revalidatePath(`/${locale}/order`);
    if (customer) revalidatePath(`/${locale}/portal`, "layout");

    return {
      outcome: {
        orderNo: outcome.orderNo,
        total: outcome.total,
        stampsEarned: outcome.stampsEarned,
        pointsEarned: outcome.pointsEarned,
        stampsBalance: outcome.stampsBalance,
        pointsBalance: outcome.pointsBalance,
        rewardCode: outcome.rewardCode,
        stampRewardCode: outcome.stampRewardCode,
        scheduledFor: scheduledFor?.toISOString() ?? null,
        trackPath: buildOrderTrackPath(outcome.orderId, locale),
        paymentUrl: outcome.paymentUrl,
        paymentMode: outcome.paymentMode,
      },
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "The order could not be placed. Please try again." };
  }
}
