"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can, type Permission } from "@/lib/auth/rbac";
import { refundOrder } from "@/lib/services/orders";
import { adjustLoyalty } from "@/lib/services/loyalty";
import { queueNotification } from "@/lib/providers";
import { getLoyaltySettings } from "@/lib/settings";
import type { CampaignChannel, CouponType, Role } from "@prisma/client";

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
  await prisma.campaign.create({
    data: { name, channel, templateKey: "custom", message, audience, createdById: staff.id },
  });
  revalidatePath("/admin/campaigns");
  return { success: "Campaign drafted." };
}

const consentFor: Record<string, string> = {
  WHATSAPP: "MARKETING_WHATSAPP",
  SMS: "MARKETING_SMS",
  EMAIL: "MARKETING_EMAIL",
};

export async function sendCampaignAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { staff, error } = await requirePermission("campaigns.manage");
  if (!staff) return { error: error ?? "Not permitted." };
  const campaignId = field(formData, "campaignId");
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!campaign) return { error: "Campaign not found." };
  if (campaign.status === "SENT") return { error: "Campaign already sent." };

  const inactiveCutoff = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
  const customers = await prisma.customer.findMany({
    where: {
      deletedAt: null,
      isActive: true,
      ...(campaign.audience === "INACTIVE_60"
        ? { OR: [{ lastVisitAt: null }, { lastVisitAt: { lt: inactiveCutoff } }] }
        : {}),
      ...(campaign.audience === "BIRTHDAY_MONTH" ? { birthDate: { not: null } } : {}),
    },
    include: { consents: true },
    take: 300,
  });

  const consentType = consentFor[campaign.channel];
  let sent = 0;
  for (const customer of customers) {
    const consent = customer.consents.find((c) => c.type === consentType);
    if (campaign.channel !== "EMAIL" && !consent?.granted) continue;
    if (campaign.channel === "EMAIL" && (!consent?.granted || !customer.email)) continue;
    await queueNotification({
      customerId: customer.id,
      recipient: campaign.channel === "EMAIL" ? customer.email : customer.mobile,
      channel: campaign.channel === "SMS" ? "SMS" : campaign.channel === "EMAIL" ? "EMAIL" : "WHATSAPP",
      event: "campaign.send",
      payload: { campaignId: campaign.id, name: campaign.name, message: campaign.message },
    });
    sent++;
  }

  await prisma.campaign.update({
    where: { id: campaign.id },
    data: { status: "SENT", sentAt: new Date(), sentCount: sent },
  });
  revalidatePath("/admin/campaigns");
  revalidatePath("/admin/outbox");
  return { success: `Campaign sent to ${sent} customers (sandbox outbox).` };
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
  const role = (field(formData, "role") === "OWNER" ? "OWNER" : "STAFF") as Role;
  const branchId = field(formData, "branchId");
  if (!name || !email || password.length < 6) return { error: "Name, email and a 6+ character password are required." };
  try {
    const created = await prisma.staffUser.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        role,
        permissions: [],
      },
    });
    if (branchId) await prisma.staffUserBranch.create({ data: { staffId: created.id, branchId } });
    revalidatePath("/admin/staff");
    return { success: "Staff member added." };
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
