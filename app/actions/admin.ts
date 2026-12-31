"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can, type Permission } from "@/lib/auth/rbac";
import { cancelOrder, refundOrder } from "@/lib/services/orders";
import { adjustLoyalty } from "@/lib/services/loyalty";
import { dispatchCampaign } from "@/lib/services/campaigns";
import { getLoyaltySettings } from "@/lib/settings";
import { emailConfigured } from "@/lib/providers/email";
import { queueNotification } from "@/lib/providers";
import { isStrongPassword, WEAK_PASSWORD_MESSAGE } from "@/lib/auth/password";
import type { CampaignChannel, CampaignStatus, CouponType, CampaignRecurrence, Role } from "@prisma/client";

export type AdminState = { error?: string; success?: string };

function field(fd: FormData, key: string) {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function requirePermission(permission: Permission) {
  const staff = await getCurrentStaff();
  if (!staff) return { staff: null, error: "Session expired. Sign in again." as string };
  if (!can(staff, permission)) return { staff: null, error: "You do not have permission for this action." };
  return { staff, error: null };
}

export async function refundOrderAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { staff, error } = await requirePermission("orders.refund");
  if (!staff) return { error: error ?? "Not permitted." };
  const orderId = field(formData, "orderId");
  const reason = field(formData, "reason") || "Staff refund";
  try {
    await refundOrder({ orderId, staffId: staff.id, reason });
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { success: "Order refunded and loyalty reversed." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Refund failed." };
  }
}

/**
 * Settles money taken at the counter for an order that was placed online as
 * "pay at collection", without pretending the food has been handed over.
 */
export async function markPaidAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { staff, error } = await requirePermission("orders");
  if (!staff) return { error: error ?? "Not permitted." };
  const orderId = field(formData, "orderId");
  if (!orderId) return { error: "Order not found." };

  try {
    const orderNo = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: { id: true, orderNo: true, status: true, paidAt: true },
      });
      if (!order) throw new Error("Order not found.");
      if (order.paidAt) throw new Error(`${order.orderNo} is already paid.`);
      if (order.status !== "PAID") throw new Error(`${order.orderNo} is ${order.status.toLowerCase()}, not awaiting payment.`);
      const now = new Date();
      await tx.payment.updateMany({ where: { orderId: order.id, status: "PENDING" }, data: { status: "PAID", paidAt: now } });
      await tx.order.update({ where: { id: order.id }, data: { paidAt: now } });
      await tx.auditLog.create({
        data: {
          actorType: "STAFF",
          actorId: staff.id,
          action: "order.payment_settled",
          entity: "Order",
          entityId: order.id,
          data: { orderNo: order.orderNo, by: staff.name },
        },
      });
      return order.orderNo;
    });
    revalidatePath("/admin/orders");
    revalidatePath("/staff/kitchen");
    revalidatePath("/admin");
    return { success: `${orderNo} marked paid — the order stays in the kitchen queue.` };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not record the payment." };
  }
}

export async function cancelOrderAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { staff, error } = await requirePermission("orders.refund");
  if (!staff) return { error: error ?? "Not permitted." };
  const orderId = field(formData, "orderId");
  const reason = field(formData, "reason") || "Cancelled by staff";
  try {
    await cancelOrder({ orderId, staffId: staff.id, reason });
    revalidatePath("/admin/orders");
    revalidatePath("/admin/reports");
    revalidatePath("/admin");
    revalidatePath("/staff/kitchen");
    return { success: "Order cancelled and loyalty reversed." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Cancel failed." };
  }
}

export async function adjustLoyaltyAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { staff, error } = await requirePermission("customers.manage");
  if (!staff) return { error: error ?? "Not permitted." };
  const customerId = field(formData, "customerId");
  const stampsDelta = Number(field(formData, "stampsDelta") || 0);
  const pointsDelta = Number(field(formData, "pointsDelta") || 0);
  const note = field(formData, "note") || "Manual adjustment";
  try {
    const result = await adjustLoyalty({ customerId, stampsDelta, pointsDelta, note, staffId: staff.id });
    if (!result.ok) return { error: result.error };
    revalidatePath(`/admin/customers/${customerId}`);
    return { success: "Balances updated." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Adjustment failed." };
  }
}

export async function saveCouponAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { staff } = await requirePermission("coupons.manage");
  if (!staff) return { error: "You do not have permission for this action." };
  const code = field(formData, "code").toUpperCase();
  const type = field(formData, "type") === "FIXED" ? "FIXED" : "PERCENT";
  const value = Number(field(formData, "value"));
  const minSpend = Number(field(formData, "minSpend") || 0);
  const maxUsesRaw = field(formData, "maxUses");
  const validToRaw = field(formData, "validTo");
  if (!code || !Number.isFinite(value) || value <= 0) return { error: "Enter a code and a positive value." };
  if (!validToRaw) return { error: "Choose a validity date." };
  try {
    await prisma.coupon.create({
      data: {
        code,
        type: type as CouponType,
        value,
        minSpend,
        maxUses: maxUsesRaw ? Number(maxUsesRaw) : null,
        validTo: new Date(`${validToRaw}T23:59:59+04:00`),
      },
    });
    revalidatePath("/admin/coupons");
    return { success: `Coupon ${code} created.` };
  } catch {
    return { error: "That coupon code already exists." };
  }
}

export async function saveCampaignAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { staff, error } = await requirePermission("campaigns.manage");
  if (!staff) return { error: error ?? "Not permitted." };
  const name = field(formData, "name");
  const channel = (field(formData, "channel") || "WHATSAPP") as CampaignChannel;
  const message = field(formData, "message");
  const audience = field(formData, "audience") || "ALL";
  if (!name || !message) return { error: "Campaign name and message are required." };

  const recurrence: CampaignRecurrence = field(formData, "recurrence") === "WEEKLY" ? "WEEKLY" : "NONE";
  const scheduleRaw = field(formData, "scheduledAt");
  let scheduledAt: Date | null = null;
  if (scheduleRaw && recurrence === "NONE") {
    scheduledAt = new Date(/T\d{2}:\d{2}$/.test(scheduleRaw) ? `${scheduleRaw}:00+04:00` : scheduleRaw);
    if (Number.isNaN(scheduledAt.getTime())) return { error: "Enter a valid send date and time." };
    if (scheduledAt.getTime() <= Date.now()) return { error: "The send date must be in the future." };
  }

  const status: CampaignStatus = recurrence === "WEEKLY" || scheduledAt ? "SCHEDULED" : "DRAFT";
  const campaignId = field(formData, "campaignId");
  const data = { name, channel, templateKey: "custom", message, audience, recurrence, scheduledAt, status };

  if (campaignId) {
    const existing = await prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!existing) return { error: "Campaign not found." };
    if (existing.status === "SENT" || existing.status === "CANCELLED") return { error: "Sent campaigns can no longer be edited." };
    await prisma.campaign.update({ where: { id: campaignId }, data });
    revalidatePath("/admin/campaigns");
    if (recurrence === "WEEKLY") return { success: "Weekly campaign updated — fires automatically every Monday and Friday." };
    if (scheduledAt) return { success: "Campaign updated and scheduled." };
    return { success: "Campaign updated." };
  }

  await prisma.campaign.create({ data: { ...data, createdById: staff.id } });
  revalidatePath("/admin/campaigns");
  if (recurrence === "WEEKLY") return { success: "Weekly campaign scheduled — fires automatically every Monday and Friday." };
  if (scheduledAt) return { success: "Campaign scheduled." };
  return { success: "Campaign drafted." };
}

export async function deleteCampaignAction(_prev: AdminState, formData: FormData): Promise<AdminState> {  const { staff, error } = await requirePermission("campaigns.manage");
  if (!staff) return { error: error ?? "Not permitted." };
  const campaignId = field(formData, "campaignId");
  const existing = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!existing) return { error: "Campaign not found." };
  await prisma.campaign.delete({ where: { id: campaignId } });
  revalidatePath("/admin/campaigns");
  return { success: `Campaign "${existing.name}" deleted.` };
}

export async function sendCampaignAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { staff, error } = await requirePermission("campaigns.manage");
  if (!staff) return { error: error ?? "Not permitted." };
  const campaignId = field(formData, "campaignId");
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!campaign) return { error: "Campaign not found." };
  if (campaign.status === "SENT" || campaign.status === "CANCELLED") return { error: "This campaign has already been sent." };

  const sent = await dispatchCampaign(campaign);
  revalidatePath("/admin/campaigns");
  revalidatePath("/admin/outbox");
  const live = process.env.MESSAGING_MODE === "live";
  return {
    success:
      campaign.recurrence === "WEEKLY"
        ? `Sent to ${sent} customers${live ? "" : " (sandbox outbox)"}. Weekly schedule remains active (next Mon/Fri).`
        : `Campaign sent to ${sent} customers${live ? "" : " (sandbox outbox)"}.`,
  };
}

export async function toggleRewardRuleAction(formData: FormData): Promise<void> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "rewards.manage")) return;
  const id = field(formData, "id");
  const rule = await prisma.rewardRule.findUnique({ where: { id } });
  if (!rule) return;
  await prisma.rewardRule.update({ where: { id }, data: { isActive: !rule.isActive } });
  revalidatePath("/admin/rewards");
}

export async function saveStaffAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { staff, error } = await requirePermission("staff.manage");
  if (!staff) return { error: error ?? "Not permitted." };
  const name = field(formData, "name");
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  const roleRaw = field(formData, "role");
  const role = (roleRaw === "OWNER" ? "OWNER" : roleRaw === "CHEF" ? "CHEF" : "STAFF") as Role;
  if (role === "OWNER" && staff.role !== "OWNER") {
    return { error: "Only the owner can create another owner account." };
  }
  const defaultPermissions =
    role === "OWNER"
      ? ["all"]
      : role === "CHEF"
        ? ["kitchen"]
        : ["pos", "orders", "customers", "rewards.redeem"];
  const branchId = field(formData, "branchId");
  if (!name || !email || !isStrongPassword(password)) {
    return { error: `Name and email are required. ${WEAK_PASSWORD_MESSAGE}` };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }
  try {
    const created = await prisma.staffUser.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        role,
        permissions: defaultPermissions,
      },
    });
    const branch = branchId
      ? await prisma.branch.findUnique({ where: { id: branchId }, select: { name: true } })
      : null;
    if (branchId) await prisma.staffUserBranch.create({ data: { staffId: created.id, branchId } });

    await queueNotification({
      customerId: null,
      recipient: created.email,
      channel: "EMAIL",
      event: "staff.welcome",
      payload: { name: created.name, role, branchName: branch?.name ?? "All branches" },
    });

    revalidatePath("/admin/staff");
    return {
      success:
        process.env.MESSAGING_MODE === "live" && emailConfigured()
          ? "Staff member added — welcome email sent."
          : "Staff member added — welcome email logged to the outbox.",
    };
  } catch {
    return { error: "A staff account with that email already exists." };
  }
}

export async function toggleStaffActiveAction(formData: FormData): Promise<void> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "staff.manage")) return;
  const id = field(formData, "id");
  if (id === staff.id) return;
  const target = await prisma.staffUser.findUnique({ where: { id } });
  if (!target) return;
  if (target.role === "OWNER" && staff.role !== "OWNER") return;
  await prisma.staffUser.update({
    where: { id },
    data: { isActive: !target.isActive, sessionVersion: { increment: 1 } },
  });
  revalidatePath("/admin/staff");
}

export async function toggleBranchAction(formData: FormData): Promise<void> {
  const staff = await getCurrentStaff();
  if (!staff || !can(staff, "branches.manage")) return;
  const id = field(formData, "id");
  const branch = await prisma.branch.findUnique({ where: { id } });
  if (!branch) return;
  await prisma.branch.update({ where: { id }, data: { isActive: !branch.isActive } });
  revalidatePath("/admin/branches");
}

export async function saveSettingsAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { staff, error } = await requirePermission("settings.manage");
  if (!staff) return { error: error ?? "Not permitted." };
  const current = await getLoyaltySettings();
  const num = (key: string, fallback: number) => {
    const value = Number(field(formData, key));
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  };
  const value = {
    pointsPerVisit: num("pointsPerVisit", current.pointsPerVisit),
    stampsRequired: Math.max(1, num("stampsRequired", current.stampsRequired)),
    rewardValidityDays: num("rewardValidityDays", current.rewardValidityDays),
    welcomeDiscountPct: num("welcomeDiscountPct", current.welcomeDiscountPct),
    birthdayDiscountPct: num("birthdayDiscountPct", current.birthdayDiscountPct),
    referralPoints: num("referralPoints", current.referralPoints),
    pointsExpiryDays: num("pointsExpiryDays", current.pointsExpiryDays),
    freeRewardSku: field(formData, "freeRewardSku") || current.freeRewardSku,
  };
  await prisma.setting.upsert({
    where: { key: "loyalty" },
    create: { key: "loyalty", value },
    update: { value },
  });
  revalidatePath("/admin/settings");
  return { success: "Loyalty settings saved." };
}
