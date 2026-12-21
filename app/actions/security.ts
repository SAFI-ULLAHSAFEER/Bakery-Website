"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { generateTotpSecret, verifyTotp } from "@/lib/auth/totp";
import type { AdminState } from "@/app/actions/admin";

function field(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function startTotpSetupAction(_formData: FormData): Promise<void> {
  const staff = await getCurrentStaff();
  if (!staff || staff.role !== "OWNER" || staff.totpEnabledAt) return;

  await prisma.staffUser.update({
    where: { id: staff.id },
    data: { totpSecret: generateTotpSecret(), totpEnabledAt: null },
  });
  revalidatePath("/admin/security");
}

export async function enableTotpAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const staff = await getCurrentStaff();
  if (!staff || staff.role !== "OWNER") return { error: "Only the owner can manage two-factor authentication." };
  if (!staff.totpSecret) return { error: "Start the setup first." };

  const code = field(formData, "code");
  if (!verifyTotp(code, staff.totpSecret)) return { error: "That code is not valid. Check your authenticator app and try again." };

  await prisma.staffUser.update({
    where: { id: staff.id },
    data: { totpEnabledAt: new Date() },
  });
  await prisma.auditLog.create({
    data: { actorType: "STAFF", actorId: staff.id, action: "auth.totp_enabled", entity: "StaffUser", entityId: staff.id },
  });
  revalidatePath("/admin/security");
  return { success: "Two-factor authentication is now active." };
}

export async function disableTotpAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const staff = await getCurrentStaff();
  if (!staff || staff.role !== "OWNER") return { error: "Only the owner can manage two-factor authentication." };

  const password = field(formData, "password");
  const code = field(formData, "code");
  const validPassword = await bcrypt.compare(password, staff.passwordHash);
  if (!validPassword) return { error: "Password is incorrect." };
  if (!staff.totpSecret || !verifyTotp(code, staff.totpSecret)) {
    return { error: "Enter the current 6-digit code from your authenticator app." };
  }

  await prisma.staffUser.update({
    where: { id: staff.id },
    data: { totpSecret: null, totpEnabledAt: null },
  });
  await prisma.auditLog.create({
    data: { actorType: "STAFF", actorId: staff.id, action: "auth.totp_disabled", entity: "StaffUser", entityId: staff.id },
  });
  revalidatePath("/admin/security");
  return { success: "Two-factor authentication has been turned off." };
}
