"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { visibleBranchIds } from "@/lib/auth/scope";
import { notifyOrderFulfillment } from "@/lib/services/order-notify";
import { cancelOrder } from "@/lib/services/orders";
import type { FulfillmentStatus } from "@prisma/client";

const NEXT_STATUS: Partial<Record<FulfillmentStatus, FulfillmentStatus>> = {
  PENDING: "PREPARING",
  PREPARING: "READY",
  READY: "COLLECTED",
};

export async function advanceKitchenAction(formData: FormData): Promise<void> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "kitchen")) return;

  const orderId = formData.get("orderId");
  if (typeof orderId !== "string" || !orderId) return;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, status: true, fulfillmentStatus: true, branchId: true },
  });
  if (!order || order.status !== "PAID") return;

  const branchIds = await visibleBranchIds(staff);
  if (branchIds && !branchIds.includes(order.branchId)) return;

  const next = NEXT_STATUS[order.fulfillmentStatus];
  if (!next) return;

  const now = new Date();
  const stamp =
    next === "PREPARING" ? { preparingAt: now } : next === "READY" ? { readyAt: now } : { collectedAt: now };

  const updated = await prisma.order.updateMany({
    where: { id: order.id, status: "PAID", fulfillmentStatus: order.fulfillmentStatus },
    data: { fulfillmentStatus: next, ...stamp },
  });
  if (!updated.count) return;

  await prisma.auditLog
    .create({
      data: {
        actorType: "STAFF",
        actorId: staff.id,
        action: "order.fulfillment",
        entity: "Order",
        entityId: order.id,
        data: { from: order.fulfillmentStatus, to: next },
      },
    })
    .catch(() => undefined);

  if (next === "READY" || next === "COLLECTED") {
    await notifyOrderFulfillment({ orderId: order.id, status: next }).catch((error) => {
      console.error("Order fulfillment notification failed", error);
    });
  }

  revalidatePath("/staff/kitchen");
}

export async function cancelKitchenOrderAction(formData: FormData): Promise<void> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "kitchen")) return;

  const orderId = formData.get("orderId");
  if (typeof orderId !== "string" || !orderId) return;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, status: true, fulfillmentStatus: true, branchId: true },
  });
  if (!order || order.status !== "PAID") return;
  if (order.fulfillmentStatus === "COLLECTED" || order.fulfillmentStatus === "CANCELLED") return;

  const branchIds = await visibleBranchIds(staff);
  if (branchIds && !branchIds.includes(order.branchId)) return;

  const reasonField = formData.get("reason");
  const reason =
    typeof reasonField === "string" && reasonField.trim()
      ? `Cancelled from kitchen: ${reasonField.trim().slice(0, 180)}`
      : "Cancelled from kitchen";

  try {
    await cancelOrder({ orderId: order.id, staffId: staff.id, reason });
  } catch (error) {
    console.error("Kitchen cancel failed", error);
    return;
  }

  revalidatePath("/staff/kitchen");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/reports");
  revalidatePath("/admin");
}
