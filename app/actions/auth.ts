"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  createCustomerSession,
  createStaffSession,
  destroyCustomerSession,
  destroyStaffSession,
} from "@/lib/auth/session";
import { publicId, referralCode } from "@/lib/services/ids";
import { getLoyaltySettings } from "@/lib/settings";
import { normalizeMobile } from "@/lib/mobile";

export type AuthState = { error?: string };

function field(fd: FormData, key: string) {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

const registerSchema = z.object({
  name: z.string().min(2),
  password: z.string().min(6),
  email: z.string().email().optional(),
});

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = field(formData, "locale") || "en";
  const name = field(formData, "name");
  const mobile = normalizeMobile(field(formData, "mobile"));
  const email = field(formData, "email");
  const birthDateRaw = field(formData, "birthDate");
  const referral = field(formData, "referral").toUpperCase();
  const password = field(formData, "password");
  const consentTerms = formData.get("consentTerms") === "on";
  const consentMarketing = formData.get("consentMarketing") === "on";

  if (!mobile) return { error: "Enter a valid Mauritian mobile number (8 digits)." };
  if (!consentTerms) return { error: "Please accept the terms and privacy policy." };

  const parsed = registerSchema.safeParse({ name, password, email: email || undefined });
  if (!parsed.success) {
    return { error: "Please check your details — name is required and password must be at least 6 characters." };
  }

  const existing = await prisma.customer.findUnique({ where: { mobile } });
  if (existing) return { error: "An account with this mobile already exists. Please sign in." };

  const passwordHash = await bcrypt.hash(password, 10);
  const settings = await getLoyaltySettings();
  const referredBy = referral
    ? await prisma.customer.findUnique({ where: { referralCode: referral } })
    : null;

  const customer = await prisma.$transaction(async (tx) => {
    const created = await tx.customer.create({
      data: {
        publicId: publicId(),
        mobile,
        name,
        email: email || null,
        passwordHash,
        locale,
        birthDate: birthDateRaw ? new Date(`${birthDateRaw}T12:00:00`) : null,
        referralCode: referralCode(),
        referredById: referredBy && referredBy.mobile !== mobile ? referredBy.id : null,
        homeBranchId: (await tx.branch.findFirst({ where: { isActive: true }, orderBy: { code: "asc" } }))?.id,
        qr: { create: { secret: crypto.randomUUID().replace(/-/g, "") } },
        consents: {
          create: [
            { type: "TERMS", granted: true },
            { type: "DATA_PROCESSING", granted: true },
            { type: "MARKETING_WHATSAPP", granted: consentMarketing },
            { type: "MARKETING_SMS", granted: consentMarketing },
            { type: "MARKETING_EMAIL", granted: consentMarketing && !!email },
          ],
        },
      },
    });

    if (referredBy && referredBy.id !== created.id) {
      await tx.referral.create({
        data: { referrerId: referredBy.id, refereeId: created.id, code: referral },
      });
    }

    const welcomeRule = await tx.rewardRule.findUnique({ where: { key: "WELCOME_10" } });
    if (welcomeRule) {
      await tx.reward.create({
        data: {
          customerId: created.id,
          ruleId: welcomeRule.id,
          code: `SBA-W-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
          periodKey: `welcome-${created.id}`,
          expiresAt: new Date(Date.now() + (welcomeRule.validityDays || settings.rewardValidityDays) * 24 * 60 * 60 * 1000),
        },
      });
    }

    return created;
  });

  await createCustomerSession(customer);
  redirect(`/${locale}/portal`);
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = field(formData, "locale") || "en";
  const identifier = field(formData, "identifier");
  const password = field(formData, "password");
  if (!identifier || !password) return { error: "Enter your mobile/email and password." };

  const mobile = normalizeMobile(identifier);
  const customer = await prisma.customer.findFirst({
    where: mobile ? { mobile } : { email: identifier.toLowerCase() },
  });
  if (!customer || customer.deletedAt || !customer.isActive) {
    return { error: "Incorrect mobile number or password." };
  }
  const valid = await bcrypt.compare(password, customer.passwordHash);
  if (!valid) return { error: "Incorrect mobile number or password." };

  await createCustomerSession(customer);
  redirect(`/${locale}/portal`);
}

export async function logoutCustomerAction() {
  await destroyCustomerSession();
  redirect("/en");
}

export async function staffLoginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  if (!email || !password) return { error: "Enter your email and password." };

  const staff = await prisma.staffUser.findUnique({
    where: { email },
    include: { branches: { include: { branch: true } } },
  });
  if (!staff || !staff.isActive) return { error: "Invalid staff credentials." };
  const valid = await bcrypt.compare(password, staff.passwordHash);
  if (!valid) return { error: "Invalid staff credentials." };

  await prisma.staffUser.update({ where: { id: staff.id }, data: { lastLoginAt: new Date() } });
  await prisma.auditLog.create({
    data: { actorType: "STAFF", actorId: staff.id, action: "auth.staff_login", entity: "StaffUser", entityId: staff.id },
  });

  const allBranches = await prisma.branch.findMany({ where: { isActive: true }, select: { id: true } });
  const branchIds =
    staff.role === "OWNER" ? allBranches.map((b) => b.id) : staff.branches.map((b) => b.branchId);

  await createStaffSession({
    id: staff.id,
    name: staff.name,
    role: staff.role,
    sessionVersion: staff.sessionVersion,
    branchIds,
  });

  redirect(staff.role === "OWNER" ? "/admin" : "/staff/pos");
}

export async function logoutStaffAction() {
  await destroyStaffSession();
  redirect("/staff/login");
}

export async function logoutEverywhereAction() {
  await destroyCustomerSession();
  await destroyStaffSession();
  redirect("/en");
}
