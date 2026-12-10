"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/auth/session";
import { createOnlineOrder } from "@/lib/services/orders";
import { normalizeMobile } from "@/lib/mobile";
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
  };
};

function field(fd: FormData, key: string) {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function placeOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const customer = await getCurrentCustomer();
  const locale = field(formData, "locale") || "en";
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

  if (!name || name.length < 2) return { error: "Enter your name." };
  if (!mobile) return { error: "Enter a valid Mauritian mobile number (8 digits)." };
  if (channel === "DELIVERY" && address.length < 6) return { error: "Enter a delivery address." };
  if (rewardId && !customer) return { error: "Sign in to use a loyalty reward." };

  const branch = await prisma.branch.findFirst({ where: { isActive: true }, orderBy: { code: "asc" } });
  if (!branch) return { error: "Online ordering is unavailable right now." };

  try {
    const outcome = await createOnlineOrder({
      branchId: branch.id,
      customerId: customer?.id ?? null,
      customerName: name,
      customerMobile: mobile,
      channel,
      address: channel === "DELIVERY" ? address : null,
      items,
      paymentProvider: payment as PaymentProvider,
      couponCode: couponCode || null,
      rewardId: rewardId || null,
      notes: notes || null,
      idempotencyKey,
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
      },
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "The order could not be placed. Please try again." };
  }
}
