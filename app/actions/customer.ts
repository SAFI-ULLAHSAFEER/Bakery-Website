"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createCustomerSession, getCurrentCustomer } from "@/lib/auth/session";
import { normalizeMobile } from "@/lib/mobile";
import { isStrongPassword, WEAK_PASSWORD_MESSAGE } from "@/lib/auth/password";

export type ProfileState = { error?: string; success?: string };

function field(fd: FormData, key: string) {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function updateProfileAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const customer = await getCurrentCustomer();
  if (!customer) return { error: "Please sign in again." };

  const name = field(formData, "name");
  const email = field(formData, "email");
  const birthDateRaw = field(formData, "birthDate");
  const locale = field(formData, "locale");
  const mobileRaw = field(formData, "mobile");

  if (name.length < 2) return { error: "Name is required." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (birthDateRaw && !/^\d{4}-\d{2}-\d{2}$/.test(birthDateRaw)) return { error: "Enter a valid date of birth." };
  const birthDate = birthDateRaw ? new Date(`${birthDateRaw}T12:00:00`) : null;
  if (birthDate && Number.isNaN(birthDate.getTime())) return { error: "Enter a valid date of birth." };
  const mobile = normalizeMobile(mobileRaw);
  if (!mobile) return { error: "Enter a valid Mauritian mobile number." };

  if (mobile !== customer.mobile) {
    const taken = await prisma.customer.findUnique({ where: { mobile } });
    if (taken) return { error: "Another account already uses this mobile number." };
  }

  await prisma.customer.update({
    where: { id: customer.id },
    data: {
      name,
      email: email || null,
      mobile,
      locale: ["en", "fr", "ar"].includes(locale) ? locale : customer.locale,
      birthDate,
    },
  });

  revalidatePath("/", "layout");
  return { success: "Profile updated." };
}

export async function changePasswordAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const customer = await getCurrentCustomer();
  if (!customer) return { error: "Please sign in again." };

  const current = field(formData, "currentPassword");
  const next = field(formData, "newPassword");
  const confirm = field(formData, "confirmPassword");

  if (!isStrongPassword(next)) return { error: WEAK_PASSWORD_MESSAGE };
  if (next !== confirm) return { error: "New passwords do not match." };

  const record = await prisma.customer.findUniqueOrThrow({ where: { id: customer.id } });
  const valid = await bcrypt.compare(current, record.passwordHash);
  if (!valid) return { error: "Current password is incorrect." };

  const updated = await prisma.customer.update({
    where: { id: customer.id },
    data: { passwordHash: await bcrypt.hash(next, 10), sessionVersion: { increment: 1 } },
  });
  await createCustomerSession(updated);
  return { success: "Password updated." };
}
