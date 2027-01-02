"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { visibleBranchIds } from "@/lib/auth/scope";
import { formatCollectLabel, formatTime } from "@/lib/dates";
import { prepWindowFor } from "@/lib/kitchen-window";
import { notifyOrderFulfillment } from "@/lib/services/order-notify";
import { cancelOrder } from "@/lib/services/orders";
import type { AdminState } from "@/app/actions/admin";
import type { FulfillmentStatus } from "@prisma/client";

const NEXT_STATUS: Partial<Record<FulfillmentStatus, FulfillmentStatus>> = {
  PENDING: "PREPARING",
  PREPARING: "READY",
  READY: "COLLECTED",
};

const PREV_STATUS: Partial<Record<FulfillmentStatus, FulfillmentStatus>> = {
  PREPARING: "PENDING",
  READY: "PREPARING",
};

const COLUMN_LABEL: Record<FulfillmentStatus, string> = {
  PENDING: "New orders",
  PREPARING: "Preparing",
  READY: "Ready",
  COLLECTED: "Collected",
  CANCELLED: "Cancelled",
};

export async function advanceKitchenAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "kitchen")) return { error: "Session expired. Sign in again." };

  const orderId = formData.get("orderId");
  if (typeof orderId !== "string" || !orderId) return { error: "Order not found." };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      orderNo: true,
      status: true,
      fulfillmentStatus: true,
      branchId: true,
      scheduledFor: true,
    },
  });
  if (!order) return { error: "Order not found." };
  if (order.status !== "PAID") return { error: `${order.orderNo} is ${order.status.toLowerCase()}, not paid.` };

  const branchIds = await visibleBranchIds(staff);
  if (branchIds && !branchIds.includes(order.branchId)) return { error: "This branch is outside your access." };

  const next = NEXT_STATUS[order.fulfillmentStatus];
  if (!next) return { error: `${order.orderNo} has no next step.` };

  const now = new Date();
  // A booked order may only be started, finished or handed over inside its
  // one-hour preparation window — food is never cooked days before collection.
  const lead = prepWindowFor(order, now);
  if (lead.locked) {
    return {
      error: `${order.orderNo} is booked for ${formatCollectLabel(lead.dueAt ?? now, now)} — it opens at ${formatTime(lead.opensAt ?? now)}, one hour before collection.`,
    };
  }

  const stamp =
    next === "PREPARING" ? { preparingAt: now } : next === "READY" ? { readyAt: now } : { collectedAt: now };

  const updated = await prisma.order.updateMany({
    where: { id: order.id, status: "PAID", fulfillmentStatus: order.fulfillmentStatus },
    data: { fulfillmentStatus: next, ...stamp },
  });
  if (!updated.count) return { error: `${order.orderNo} changed on another screen — refresh and try again.` };

  // A website order taken as "pay at the counter" holds no money until the food is
  // handed over, so collecting it is the moment that cash becomes real.
  if (next === "COLLECTED") {
    await prisma
      .$transaction(async (tx) => {
        const pending = await tx.payment.findFirst({
          where: { orderId: order.id, status: "PENDING" },
          select: { id: true },
        });
        if (!pending) return;
        await tx.payment.update({ where: { id: pending.id }, data: { status: "PAID", paidAt: now } });
        await tx.order.update({ where: { id: order.id }, data: { paidAt: now } });
      })
      .catch((error) => console.error("Counter payment settle failed", error));
  }

  await prisma.auditLog
    .create({
      data: {
        actorType: "STAFF",
        actorId: staff.id,
        action: "order.fulfillment",
        entity: "Order",
        entityId: order.id,
        data: { from: order.fulfillmentStatus, to: next, by: staff.name },
      },
    })
    .catch(() => undefined);

  if (next === "READY" || next === "COLLECTED") {
    await notifyOrderFulfillment({ orderId: order.id, status: next }).catch((error) => {
      console.error("Order fulfillment notification failed", error);
    });
  }

  revalidatePath("/staff/kitchen");
  revalidatePath("/admin/orders");
  return { success: `${order.orderNo} moved to ${COLUMN_LABEL[next]}.` };
}

/** Puts a ticket back one column when the wrong button was pressed — no cancel, no lost order. */
export async function revertKitchenAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "kitchen")) return { error: "Session expired. Sign in again." };

  const orderId = formData.get("orderId");
  if (typeof orderId !== "string" || !orderId) return { error: "Order not found." };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, orderNo: true, status: true, fulfillmentStatus: true, branchId: true },
  });
  if (!order) return { error: "Order not found." };

  const back = PREV_STATUS[order.fulfillmentStatus];
  if (!back) {
    return {
      error:
        order.fulfillmentStatus === "CANCELLED"
          ? `${order.orderNo} is cancelled — restore it from Orders instead.`
          : order.fulfillmentStatus === "COLLECTED"
            ? `${order.orderNo} is collected — use Reopen ticket in Orders to put it back in the queue.`
            : `${order.orderNo} is already in ${COLUMN_LABEL[order.fulfillmentStatus]}.`,
    };
  }
  if (order.status !== "PAID") return { error: `${order.orderNo} is ${order.status.toLowerCase()}, not paid.` };

  const branchIds = await visibleBranchIds(staff);
  if (branchIds && !branchIds.includes(order.branchId)) return { error: "This branch is outside your access." };

  const cleared = back === "PENDING" ? { preparingAt: null } : { readyAt: null };
  const updated = await prisma.order.updateMany({
    where: { id: order.id, status: "PAID", fulfillmentStatus: order.fulfillmentStatus },
    data: { fulfillmentStatus: back, ...cleared },
  });
  if (!updated.count) return { error: `${order.orderNo} changed on another screen — refresh and try again.` };

  await prisma.auditLog
    .create({
      data: {
        actorType: "STAFF",
        actorId: staff.id,
        action: "order.fulfillment_revert",
        entity: "Order",
        entityId: order.id,
        data: { from: order.fulfillmentStatus, to: back, by: staff.name },
      },
    })
    .catch(() => undefined);

  revalidatePath("/staff/kitchen");
  revalidatePath("/admin/orders");
  return { success: `${order.orderNo} moved back to ${COLUMN_LABEL[back]}.` };
}

/**
 * Puts a wrongly-collected ticket back at the start of the queue. The money stays
 * recorded — the customer paid — only the hand-over stamps are cleared, so a booking
 * marked collected days early returns to its booked-ahead hold instead.
 */
export async function reopenTicketAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "kitchen")) return { error: "Session expired. Sign in again." };

  const orderId = formData.get("orderId");
  if (typeof orderId !== "string" || !orderId) return { error: "Order not found." };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      orderNo: true,
      status: true,
      fulfillmentStatus: true,
      branchId: true,
      scheduledFor: true,
      channel: true,
    },
  });
  if (!order) return { error: "Order not found." };
  if (order.status !== "PAID") return { error: `${order.orderNo} is ${order.status.toLowerCase()}, not a live order.` };
  if (order.fulfillmentStatus !== "COLLECTED") {
    return { error: `${order.orderNo} is not collected — use Move back on the kitchen board.` };
  }

  const branchIds = await visibleBranchIds(staff);
  if (branchIds && !branchIds.includes(order.branchId)) return { error: "This branch is outside your access." };

  const updated = await prisma.order.updateMany({
    where: { id: order.id, status: "PAID", fulfillmentStatus: "COLLECTED" },
    data: { fulfillmentStatus: "PENDING", preparingAt: null, readyAt: null, collectedAt: null },
  });
  if (!updated.count) return { error: `${order.orderNo} changed on another screen — refresh and try again.` };

  // Online orders that pay at the counter only became "paid" because the ticket
  // was marked collected. Reopening such a ticket puts that money back to unpaid,
  // unless staff had already recorded the cash separately before the mis-click.
  let paymentReset = false;
  if (order.channel !== "POS") {
    const recordedSeparately = await prisma.auditLog.findFirst({
      where: { entity: "Order", entityId: order.id, action: "order.payment_settled" },
      select: { id: true },
    });
    if (!recordedSeparately) {
      paymentReset = await prisma.$transaction(async (tx) => {
        const reverted = await tx.payment.updateMany({
          where: { orderId: order.id, provider: "CASH", status: "PAID" },
          data: { status: "PENDING", paidAt: null },
        });
        if (!reverted.count) return false;
        await tx.order.update({ where: { id: order.id }, data: { paidAt: null } });
        return true;
      });
    }
  }

  await prisma.auditLog
    .create({
      data: {
        actorType: "STAFF",
        actorId: staff.id,
        action: "order.fulfillment_reopen",
        entity: "Order",
        entityId: order.id,
        data: { from: "COLLECTED", to: "PENDING", by: staff.name, paymentKept: !paymentReset },
      },
    })
    .catch(() => undefined);

  const held = order.scheduledFor ? " It returns to Booked ahead until an hour before the collect time." : "";
  const moneyNote = paymentReset ? " Payment is back to pay at counter." : " The payment stays recorded.";
  revalidatePath("/staff/kitchen");
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return { success: `${order.orderNo} reopened.${moneyNote}${held}` };
}

export async function cancelKitchenOrderAction(
  _prev: AdminState,
  formData: FormData
): Promise<AdminState> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "kitchen")) return { error: "Session expired. Sign in again." };

  const orderId = formData.get("orderId");
  if (typeof orderId !== "string" || !orderId) return { error: "Order not found." };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, orderNo: true, status: true, fulfillmentStatus: true, branchId: true },
  });
  if (!order) return { error: "Order not found." };
  if (order.status === "CANCELLED" || order.fulfillmentStatus === "CANCELLED") {
    return { success: `${order.orderNo} is already cancelled.` };
  }
  if (order.fulfillmentStatus === "COLLECTED") {
    return { error: `${order.orderNo} was already marked collected — use Refund in Orders instead.` };
  }
  if (order.status !== "PAID") {
    return { error: `${order.orderNo} is ${order.status.toLowerCase()}, not paid, so there is nothing to cancel.` };
  }

  const branchIds = await visibleBranchIds(staff);
  if (branchIds && !branchIds.includes(order.branchId)) return { error: "This branch is outside your access." };

  const reasonField = formData.get("reason");
  const reason =
    typeof reasonField === "string" && reasonField.trim()
      ? `Cancelled from kitchen: ${reasonField.trim().slice(0, 180)}`
      : "Cancelled from kitchen";

  try {
    await cancelOrder({ orderId: order.id, staffId: staff.id, reason });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Cancel failed." };
  }

  revalidatePath("/staff/kitchen");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/reports");
  revalidatePath("/admin");
  return { success: `${order.orderNo} cancelled — loyalty reversed and shown as CANCELLED in reports.` };
}
