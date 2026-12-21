"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isLocale } from "@/lib/i18n";
import { verifyJuicePaymentToken } from "@/lib/services/payment-tokens";
import { cancelJuiceOrder, finalizeJuicePayment } from "@/lib/services/juice";
import { juiceLive } from "@/lib/providers/juice";
import { buildOrderConfirmedPath } from "@/lib/services/tracking";

function field(fd: FormData, key: string) {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function resolveOrder(formData: FormData) {
  const orderId = field(formData, "o");
  const token = field(formData, "t");
  const localeRaw = field(formData, "l");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  if (!orderId || !verifyJuicePaymentToken(orderId, token)) return { locale, order: null };
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  return { locale, order };
}

export async function payJuiceSandboxAction(formData: FormData) {
  if (juiceLive()) redirect("/");
  const { locale, order } = await resolveOrder(formData);
  if (!order) redirect(`/${locale}/order`);

  if (order.status === "DRAFT") {
    await finalizeJuicePayment({
      orderNo: order.orderNo,
      gatewayPayload: { sandbox: true, simulator: "juice-sandbox" },
    });
  }
  redirect(buildOrderConfirmedPath(order.id, locale));
}

export async function cancelJuiceSandboxAction(formData: FormData) {
  if (juiceLive()) redirect("/");
  const { locale, order } = await resolveOrder(formData);
  if (!order) redirect(`/${locale}/order`);

  if (order.status === "DRAFT") {
    await cancelJuiceOrder({ orderId: order.id, reason: "Cancelled on Juice sandbox page" });
  }
  redirect(buildOrderConfirmedPath(order.id, locale));
}
